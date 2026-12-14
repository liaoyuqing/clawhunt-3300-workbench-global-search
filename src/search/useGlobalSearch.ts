import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { runLocalProviders } from './providerRegistry';
import { addRecent, clearRecent, readRecent, removeRecent } from './recentSearches';
import { createSearchClient, SearchAbortedError, type SearchClient } from './searchClient';
import { SEARCH_TYPES, type SearchGroup, type SearchItem, type SearchType } from './types';

export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface UseGlobalSearchOptions {
  userId: string;
  debounceMs?: number;
  minChars?: number;
  limit?: number;
  client?: SearchClient;
  onOpenItem?: (item: SearchItem) => void;
  onSeeAll?: (query: string) => void;
}

/** 把接口结果与本地搜索源结果按固定类型顺序合并、按 id/url 去重。 */
export function mergeGroups(remote: SearchGroup[], local: SearchItem[]): SearchGroup[] {
  const buckets = new Map<SearchType, SearchItem[]>();
  for (const type of SEARCH_TYPES) buckets.set(type, []);

  for (const group of remote) {
    const bucket = buckets.get(group.type);
    if (!bucket) continue;
    for (const item of group.items) {
      if (bucket.some((existing) => existing.id === item.id || existing.url === item.url)) continue;
      bucket.push(item);
    }
  }

  for (const item of local) {
    const bucket = buckets.get(item.type);
    if (!bucket) continue;
    if (bucket.some((existing) => existing.id === item.id || existing.url === item.url)) continue;
    bucket.push(item);
  }

  return SEARCH_TYPES.map((type) => ({ type, items: buckets.get(type) ?? [] })).filter(
    (group) => group.items.length > 0,
  );
}

/**
 * 顶栏全局搜索状态机：防抖 300ms、≥2 字才请求、新请求取消上一个、合并本地搜索源、
 * 维护下拉展开/键盘活动项/最近搜索。
 */
export function useGlobalSearch(options: UseGlobalSearchOptions) {
  const { userId, debounceMs = 300, minChars = 2, limit = 5, onOpenItem, onSeeAll } = options;

  const clientRef = useRef<SearchClient | null>(options.client ?? null);
  if (clientRef.current === null) clientRef.current = createSearchClient();
  const client = clientRef.current;

  const [query, setQueryState] = useState('');
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [groups, setGroups] = useState<SearchGroup[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recents, setRecents] = useState<string[]>(() => readRecent(userId));

  const requestSeq = useRef(0);

  const runSearch = useCallback(
    async (keyword: string) => {
      const seq = ++requestSeq.current;
      setStatus('loading');
      const localPromise = runLocalProviders(keyword);
      try {
        const remote = await client.search(keyword, { limit });
        const local = await localPromise;
        if (seq !== requestSeq.current) return;
        // 下拉与键盘导航共用同一份数据：每组截断到 limit 条（默认 5）。
        const merged = mergeGroups(remote.groups, local).map((group) => ({
          ...group,
          items: group.items.slice(0, limit),
        }));
        setGroups(merged);
        setActiveIndex(-1);
        setStatus(merged.length > 0 ? 'success' : 'empty');
      } catch (error) {
        if (error instanceof SearchAbortedError) return;
        if (seq !== requestSeq.current) return;
        setGroups([]);
        setActiveIndex(-1);
        setStatus('error');
      }
    },
    [client, limit],
  );

  useEffect(() => {
    const keyword = query.trim();
    if (keyword.length < minChars) {
      client.cancel();
      requestSeq.current += 1;
      setGroups([]);
      setActiveIndex(-1);
      setStatus('idle');
      return;
    }
    const timer = setTimeout(() => {
      void runSearch(keyword);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [query, minChars, debounceMs, client, runSearch]);

  useEffect(() => () => client.cancel(), [client]);

  const setQuery = useCallback((next: string) => {
    setQueryState(next);
  }, []);

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  const moveActive = useCallback(
    (delta: number) => {
      const total = flatItems.length;
      if (total === 0) return;
      setActiveIndex((current) => {
        if (current < 0) return delta > 0 ? 0 : total - 1;
        return (current + delta + total) % total;
      });
    },
    [flatItems.length],
  );

  const remember = useCallback(
    (keyword: string) => {
      setRecents(addRecent(userId, keyword));
    },
    [userId],
  );

  const select = useCallback(
    (item: SearchItem) => {
      remember(query);
      setOpen(false);
      setActiveIndex(-1);
      onOpenItem?.(item);
    },
    [onOpenItem, query, remember],
  );

  const seeAll = useCallback(() => {
    const keyword = query.trim();
    if (!keyword) return;
    remember(keyword);
    setOpen(false);
    setActiveIndex(-1);
    onSeeAll?.(keyword);
  }, [onSeeAll, query, remember]);

  const retry = useCallback(() => {
    const keyword = query.trim();
    if (keyword.length >= minChars) void runSearch(keyword);
  }, [minChars, query, runSearch]);

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  const removeRecentItem = useCallback(
    (keyword: string) => {
      setRecents(removeRecent(userId, keyword));
    },
    [userId],
  );

  const clearRecents = useCallback(() => {
    setRecents(clearRecent(userId));
  }, [userId]);

  return {
    query,
    setQuery,
    open,
    setOpen,
    close,
    status,
    groups,
    flatItems,
    activeIndex,
    setActiveIndex,
    moveActive,
    select,
    seeAll,
    retry,
    recents,
    removeRecentItem,
    clearRecents,
    minChars,
  };
}
