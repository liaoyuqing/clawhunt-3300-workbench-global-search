import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchResultsPage } from '../src/pages/SearchResultsPage';
import { LocationProbe, item } from './helpers';
import type { SearchGroup } from '../src/search/types';

const CONTRACTS: SearchGroup = {
  type: 'contract',
  items: Array.from({ length: 12 }, (_, index) =>
    item({
      id: `k-${index}`,
      type: 'contract',
      title: `合同 ${index + 1}`,
      subtitle: `CON-${index + 1}`,
      url: `/contracts/k-${index}`,
      highlights: [{ start: 0, end: 2, field: 'title' }],
    }),
  ),
};

const COMPANIES: SearchGroup = {
  type: 'company',
  items: [item({ id: 'c-1', type: 'company', title: '合同云服务', url: '/companies/c-1' })],
};

function renderPage(url = '/search?q=合同') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <SearchResultsPage />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('搜索结果页：分标签页与分页', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('按类型分标签页、每页 10 条、可翻页', async () => {
    vi.stubGlobal('fetch', async () =>
      new Response(JSON.stringify({ groups: [COMPANIES, CONTRACTS] }), { status: 200 }),
    );
    renderPage();

    await waitFor(() => expect(screen.getByTestId('results-list')).toBeInTheDocument());
    expect(screen.getByTestId('results-meta')).toHaveTextContent('共 13 条');

    const list = screen.getByTestId('results-list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(10);

    const tabs = document.querySelector('.ch-results__tabs') as HTMLElement;
    fireEvent.click(within(tabs).getByText('合同 12'));
    await act(async () => {});
    expect(within(screen.getByTestId('results-list')).getAllByRole('listitem')).toHaveLength(10);

    const pager = document.querySelector('.ch-results__pager') as HTMLElement;
    fireEvent.click(within(pager).getByText('2'));
    await act(async () => {});
    expect(within(screen.getByTestId('results-list')).getAllByRole('listitem')).toHaveLength(2);
  });

  it('关键词不足 2 个字符时不请求，直接提示', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    renderPage('/search?q=合');
    expect(screen.getByText('至少输入 2 个字符再查看搜索结果')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('请求失败时显示错误与重试按钮', async () => {
    let calls = 0;
    vi.stubGlobal('fetch', async () => {
      calls += 1;
      if (calls === 1) throw new TypeError('boom');
      return new Response(JSON.stringify({ groups: [COMPANIES] }), { status: 200 });
    });
    renderPage();
    await waitFor(() => expect(screen.getByTestId('results-error')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: '重试' }));
    await waitFor(() => expect(screen.getByTestId('results-list')).toBeInTheDocument());
    expect(calls).toBe(2);
  });
});
