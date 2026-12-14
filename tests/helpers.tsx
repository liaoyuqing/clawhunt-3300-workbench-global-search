import type { ReactElement } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { render } from '@testing-library/react';
import type { SearchGroup, SearchItem } from '../src/search/types';

export function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

export function renderWithRouter(ui: ReactElement, initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {ui}
      <LocationProbe />
    </MemoryRouter>,
  );
}

export function makeResponse(groups: SearchGroup[]): Response {
  return new Response(JSON.stringify({ groups }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function item(partial: Partial<SearchItem> & Pick<SearchItem, 'id' | 'type' | 'title' | 'url'>): SearchItem {
  return { highlights: [], ...partial };
}

export interface ControlledCall {
  url: string;
  signal?: AbortSignal;
  resolve: (groups: SearchGroup[]) => void;
  reject: (error: unknown) => void;
}

export interface ControlledFetch {
  fetchImpl: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
  calls: ControlledCall[];
}

/** 手工控制每次请求的 Promise，用来断言取消与并发顺序。 */
export function createControlledFetch(): ControlledFetch {
  const calls: ControlledCall[] = [];
  const fetchImpl = (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : String(input);
    const signal = init?.signal ?? undefined;
    return new Promise<Response>((resolve, reject) => {
      calls.push({
        url,
        signal,
        resolve: (groups) => resolve(makeResponse(groups)),
        reject,
      });
      signal?.addEventListener('abort', () => {
        reject(Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' }));
      });
    });
  };
  return { fetchImpl, calls };
}

/** 立即返回固定分组，用于键盘、结果页等交互用例。 */
export function stubFetchWith(groups: SearchGroup[]) {
  const urls: string[] = [];
  const fetchImpl = async (input: string | URL | Request) => {
    urls.push(typeof input === 'string' ? input : String(input));
    return makeResponse(groups);
  };
  return { fetchImpl, urls };
}
