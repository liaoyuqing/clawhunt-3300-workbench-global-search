import { delay, http, HttpResponse } from 'msw';
import { searchFixture } from './fixtures';
import type { SearchType } from '../search/types';

const SEARCH_TYPES: SearchType[] = ['company', 'contact', 'contract', 'event', 'doc', 'page'];

/** 与 GET /api/search?q=&types=&limit=5 的契约一致；接入真实后端时整段移除。 */
export const handlers = [
  http.get('*/api/search', async ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim();
    const typesParam = url.searchParams.get('types');
    const types = typesParam
      ? (typesParam.split(',').filter((value): value is SearchType => SEARCH_TYPES.includes(value as SearchType)))
      : undefined;
    const limit = Number(url.searchParams.get('limit') ?? '5') || 5;

    await delay(120);

    return HttpResponse.json({ groups: searchFixture(q, { types, limit }) });
  }),
];
