import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from '../src/search/SearchBox';
import { SearchResultsPage } from '../src/pages/SearchResultsPage';
import { server } from '../src/mocks/server';

describe('MSW mock 端到端', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('顶栏搜索走 GET /api/search 并渲染分组结果', async () => {
    render(
      <MemoryRouter>
        <SearchBox userId="u-msw" />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId('global-search-input'), { target: { value: '云启' } });

    await waitFor(() => expect(screen.getByTestId('search-group-company')).toBeInTheDocument(), {
      timeout: 5000,
    });
    expect(screen.getByTestId('search-group-company')).toHaveTextContent('云启智能科技');
    expect(screen.getByTestId('search-see-all')).toBeInTheDocument();
  });

  it('结果页通过同一 handler 拿到分页数据', async () => {
    render(
      <MemoryRouter initialEntries={['/search?q=合同']}>
        <SearchResultsPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByTestId('results-list')).toBeInTheDocument(), {
      timeout: 5000,
    });
    const rows = screen.getAllByRole('listitem');
    expect(rows.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/共 \d+ 条/).length).toBeGreaterThan(0);
  });
});
