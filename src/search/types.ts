export const SEARCH_TYPES = ['company', 'contact', 'contract', 'event', 'doc', 'page'] as const;

export type SearchType = (typeof SEARCH_TYPES)[number];

/** 命中区间：半开区间 [start, end)，按字符下标；field 缺省视为 title。 */
export interface HighlightRange {
  start: number;
  end: number;
  field?: 'title' | 'subtitle';
}

export interface SearchItem {
  id: string;
  type: SearchType;
  title: string;
  subtitle?: string;
  url: string;
  highlights: HighlightRange[];
}

export interface SearchGroup {
  type: SearchType;
  items: SearchItem[];
}

export interface SearchResponse {
  groups: SearchGroup[];
}

/** 前端本地搜索源：registerSearchProvider 的入参。 */
export interface SearchProvider {
  type: SearchType;
  labelKey: string;
  icon?: string;
  search: (q: string) => SearchItem[] | Promise<SearchItem[]>;
}
