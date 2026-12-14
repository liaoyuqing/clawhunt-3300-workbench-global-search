import type { SearchResponse, SearchType } from './types';

export class SearchAbortedError extends Error {
  constructor() {
    super('search request aborted');
    this.name = 'SearchAbortedError';
  }
}

export interface SearchRequestOptions {
  types?: SearchType[];
  limit?: number;
}

export type SearchTransport = (
  input: string,
  init: { signal: AbortSignal; headers: Record<string, string> },
) => Promise<Response>;

export interface SearchClient {
  search: (q: string, options?: SearchRequestOptions) => Promise<SearchResponse>;
  cancel: () => void;
  lastUrl: () => string | null;
}

export function buildSearchPath(q: string, options: SearchRequestOptions = {}): string {
  const params = new URLSearchParams();
  params.set('q', q);
  if (options.types && options.types.length > 0) params.set('types', options.types.join(','));
  params.set('limit', String(options.limit ?? 5));
  return `/api/search?${params.toString()}`;
}

function toAbsolute(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin =
    typeof window !== 'undefined' && window.location && window.location.origin
      ? window.location.origin
      : 'http://127.0.0.1';
  return new URL(path, origin).toString();
}

const defaultTransport: SearchTransport = (input, init) => globalThis.fetch(input, init);

function normalizeResponse(input: unknown): SearchResponse {
  const data = input as Partial<SearchResponse> | null | undefined;
  const groups = Array.isArray(data?.groups) ? data!.groups! : [];
  return {
    groups: groups
      .filter((g) => g && Array.isArray(g.items))
      .map((g) => ({ type: g.type, items: g.items.map((item) => ({ ...item, highlights: item.highlights ?? [] })) })),
  };
}

/**
 * 每发起一次搜索就 abort 上一个请求：AbortController 只保留最新一个。
 * 返回的 Promise 在请求被取消时以 SearchAbortedError 拒绝，调用方静默丢弃即可。
 */
export function createSearchClient(transport: SearchTransport = defaultTransport): SearchClient {
  let controller: AbortController | null = null;
  let lastUrl: string | null = null;

  const cancel = () => {
    controller?.abort();
    controller = null;
  };

  return {
    cancel,
    lastUrl: () => lastUrl,
    async search(q: string, options: SearchRequestOptions = {}) {
      cancel();
      const current = new AbortController();
      controller = current;
      lastUrl = buildSearchPath(q, options);

      let response: Response;
      try {
        response = await transport(toAbsolute(lastUrl), {
          signal: current.signal,
          headers: { Accept: 'application/json' },
        });
      } catch (error) {
        if (current.signal.aborted) throw new SearchAbortedError();
        throw error;
      }

      if (current.signal.aborted) throw new SearchAbortedError();
      if (!response.ok) throw new Error(`搜索接口返回 HTTP ${response.status}`);

      const payload = await response.json();
      if (current.signal.aborted) throw new SearchAbortedError();
      return normalizeResponse(payload);
    },
  };
}
