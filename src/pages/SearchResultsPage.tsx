import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Empty, Loading, Pagination, Tabs } from 'tdesign-react';
import { ErrorCircleIcon } from 'tdesign-icons-react';
import { Highlight } from '../search/Highlight';
import { mergeGroups } from '../search/useGlobalSearch';
import { runLocalProviders } from '../search/providerRegistry';
import { createSearchClient, SearchAbortedError } from '../search/searchClient';
import { TYPE_META, TYPE_ORDER } from '../search/typeMeta';
import type { HighlightRange, SearchGroup, SearchItem, SearchType } from '../search/types';

const PAGE_SIZE = 10;
const RESULT_LIMIT = 50;

type TabValue = 'all' | SearchType;

type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; groups: SearchGroup[] }
  | { status: 'error'; message: string };

function ranges(item: SearchItem, field: 'title' | 'subtitle'): HighlightRange[] {
  return item.highlights.filter((range) => (range.field ?? 'title') === field);
}

export function SearchResultsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const keyword = (params.get('q') ?? '').trim();
  const [tab, setTab] = useState<TabValue>('all');
  const [page, setPage] = useState(1);
  const [state, setState] = useState<LoadState>({ status: 'idle' });
  const client = useMemo(() => createSearchClient(), []);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (keyword.length < 2) {
      setState({ status: 'idle' });
      return;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    const run = async () => {
      const localPromise = runLocalProviders(keyword);
      try {
        const remote = await client.search(keyword, { limit: RESULT_LIMIT });
        const local = await localPromise;
        if (cancelled) return;
        setState({ status: 'success', groups: mergeGroups(remote.groups, local) });
      } catch (error) {
        if (cancelled || error instanceof SearchAbortedError) return;
        setState({ status: 'error', message: '无法连接搜索服务，请检查网络后重试' });
      }
    };
    void run();
    return () => {
      cancelled = true;
      client.cancel();
    };
  }, [client, keyword, reloadToken]);

  const groups = state.status === 'success' ? state.groups : [];
  const countOf = useCallback(
    (type: SearchType) => groups.find((group) => group.type === type)?.items.length ?? 0,
    [groups],
  );
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  const tabItems = useMemo(
    () => [
      { value: 'all', label: `全部 ${total}` },
      ...TYPE_ORDER.map((type) => ({ value: type, label: `${TYPE_META[type].label} ${countOf(type)}` })),
    ],
    [countOf, total],
  );

  const visibleItems = useMemo(() => {
    const items = tab === 'all' ? groups.flatMap((group) => group.items) : (groups.find((g) => g.type === tab)?.items ?? []);
    return items;
  }, [groups, tab]);

  const pageCount = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  useEffect(() => {
    setPage(1);
  }, [keyword, tab]);

  const pageItems = visibleItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="ch-page ch-results">
      <header className="ch-results__head">
        <div>
          <h1 className="ch-page__title">搜索结果</h1>
          <p className="ch-results__meta" data-testid="results-meta">
            {keyword ? (
              <>
                关键词「<strong>{keyword}</strong>」
                {state.status === 'success' ? ` · 共 ${total} 条` : null}
              </>
            ) : (
              '请从顶栏搜索框输入关键词'
            )}
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate('/')}>
          返回工作台
        </Button>
      </header>

      {keyword.length < 2 ? (
        <Empty description="至少输入 2 个字符再查看搜索结果" />
      ) : null}

      {keyword.length >= 2 && state.status === 'success' && total > 0 ? (
        <Tabs value={tab} onChange={(value) => setTab(value as TabValue)} className="ch-results__tabs">
          {tabItems.map((entry) => (
            <Tabs.TabPanel key={entry.value} value={entry.value} label={entry.label} />
          ))}
        </Tabs>
      ) : null}

      {state.status === 'loading' ? (
        <div className="ch-results__state" data-testid="results-loading">
          <Loading size="18px" />
          <span>正在搜索「{keyword}」…</span>
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div className="ch-results__state ch-results__state--error" data-testid="results-error">
          <ErrorCircleIcon />
          <span>搜索失败：{state.message}</span>
          <Button size="small" variant="outline" onClick={() => setReloadToken((token) => token + 1)}>
            重试
          </Button>
        </div>
      ) : null}

      {state.status === 'success' && visibleItems.length === 0 ? (
        <div data-testid="results-empty">
          <Empty description={`没有找到与「${keyword}」相关的结果`} />
        </div>
      ) : null}

      {state.status === 'success' && pageItems.length > 0 ? (
        <>
          <ul className="ch-results__list" data-testid="results-list">
            {pageItems.map((item) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.Icon;
              return (
                <li key={`${item.type}:${item.id}`} className="ch-result">
                  <span className={`ch-result__icon ch-result__icon--${item.type}`}>
                    <Icon />
                  </span>
                  <div className="ch-result__body">
                    <Link to={item.url} className="ch-result__title">
                      <Highlight text={item.title} ranges={ranges(item, 'title')} />
                    </Link>
                    {item.subtitle ? (
                      <p className="ch-result__subtitle">
                        <Highlight text={item.subtitle} ranges={ranges(item, 'subtitle')} />
                      </p>
                    ) : null}
                    <span className="ch-result__url">{item.url}</span>
                  </div>
                  <span className="ch-result__type">{meta.label}</span>
                </li>
              );
            })}
          </ul>
          <div className="ch-results__pager">
            <Pagination
              total={visibleItems.length}
              pageSize={PAGE_SIZE}
              current={Math.min(page, pageCount)}
              onChange={(info) => setPage(info.current)}
              showJumper
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
