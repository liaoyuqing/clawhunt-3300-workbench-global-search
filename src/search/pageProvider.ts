import { findRanges } from './highlightRanges';
import type { SearchItem, SearchProvider } from './types';
import type { MenuItem } from '../config/menu';

export interface PageSearchProvider extends Omit<SearchProvider, 'search'> {
  search: (keyword: string) => SearchItem[];
}

export const PAGE_PROVIDER_LABEL_KEY = 'search.provider.page';

/**
 * 内置「页面」搜索源：只在当前用户可见的菜单项里做本地匹配，不发请求。
 */
export function createPageSearchProvider(menu: MenuItem[]): PageSearchProvider {
  const visible = menu.filter((item) => item.visible);
  return {
    type: 'page',
    labelKey: PAGE_PROVIDER_LABEL_KEY,
    icon: 'page',
    search(q: string): SearchItem[] {
      const needle = q.trim();
      if (needle.length === 0) return [];
      const lower = needle.toLowerCase();
      const matched: SearchItem[] = [];
      for (const item of visible) {
        const haystack = [item.label, ...(item.keywords ?? [])].join(' ');
        if (!haystack.toLowerCase().includes(lower)) continue;
        const titleRanges = findRanges(item.label, needle);
        matched.push({
          id: `page:${item.key}`,
          type: 'page',
          title: item.label,
          subtitle: '工作台页面',
          url: item.path,
          highlights: titleRanges.map((range) => ({ ...range, field: 'title' as const })),
        });
        if (matched.length >= 5) break;
      }
      return matched;
    },
  };
}
