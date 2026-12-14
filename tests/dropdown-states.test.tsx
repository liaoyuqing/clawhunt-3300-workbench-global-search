import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from '../src/search/SearchBox';
import { registerSearchProvider, clearSearchProviders } from '../src/search/providerRegistry';
import { createControlledFetch, item, makeResponse, stubFetchWith } from './helpers';
import type { SearchGroup } from '../src/search/types';

function renderBox() {
  return render(
    <MemoryRouter>
      <SearchBox userId="u-state" />
    </MemoryRouter>,
  );
}

async function typeKeyword(value: string) {
  const input = screen.getByTestId('global-search-input');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(320);
  });
  return input;
}

describe('下拉三态、分组上限、本地源合并与快捷键', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearSearchProviders();
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clearSearchProviders();
  });

  it('加载中显示 loading 状态', async () => {
    const controlled = createControlledFetch();
    vi.stubGlobal('fetch', controlled.fetchImpl);
    renderBox();
    await typeKeyword('云启');
    expect(screen.getByTestId('search-loading')).toHaveTextContent('正在搜索「云启」');
    expect(controlled.calls).toHaveLength(1);
  });

  it('空结果显示空状态', async () => {
    const stub = stubFetchWith([]);
    vi.stubGlobal('fetch', stub.fetchImpl);
    renderBox();
    await typeKeyword('不存在的关键词');
    await act(async () => {});
    expect(screen.getByTestId('search-empty')).toHaveTextContent('没有找到与「不存在的关键词」相关的结果');
  });

  it('请求失败显示错误状态并可重试', async () => {
    let attempts = 0;
    const fetchImpl = async () => {
      attempts += 1;
      if (attempts === 1) throw new TypeError('network down');
      return makeResponse([
        { type: 'company', items: [item({ id: 'c-01', type: 'company', title: '云启智能科技', url: '/companies/c-01' })] },
      ]);
    };
    vi.stubGlobal('fetch', fetchImpl);
    renderBox();
    await typeKeyword('云启');
    await act(async () => {});
    expect(screen.getByTestId('search-error')).toHaveTextContent('搜索请求失败');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '重试' }));
      await vi.advanceTimersByTimeAsync(0);
    });
    await act(async () => {});
    expect(attempts).toBe(2);
    expect(screen.getByText('云启智能科技')).toBeInTheDocument();
  });

  it('每组最多显示 5 条并带类型图标', async () => {
    const many: SearchGroup[] = [
      {
        type: 'company',
        items: Array.from({ length: 8 }, (_, index) =>
          item({ id: `c-${index}`, type: 'company', title: `云启企业 ${index}`, url: `/companies/c-${index}` }),
        ),
      },
    ];
    vi.stubGlobal('fetch', stubFetchWith(many).fetchImpl);
    renderBox();
    await typeKeyword('云启');
    await act(async () => {});

    const group = screen.getByTestId('search-group-company');
    expect(within(group).getAllByRole('option')).toHaveLength(5);
    expect(group.querySelector('svg')).not.toBeNull();
  });

  it('本地搜索源结果与接口结果合并、按 url 去重', async () => {
    registerSearchProvider({
      type: 'page',
      labelKey: 'test.local',
      search: () => [
        item({ id: 'local-1', type: 'page', title: '合同台账（本地）', url: '/contracts' }),
        item({ id: 'local-2', type: 'page', title: '合同模板库', url: '/pages/contract-templates' }),
      ],
    });
    vi.stubGlobal('fetch', stubFetchWith([
      { type: 'page', items: [item({ id: 'api-1', type: 'page', title: '合同模板库', url: '/pages/contract-templates' })] },
    ]).fetchImpl);
    renderBox();
    await typeKeyword('合同');
    await act(async () => {});

    const group = screen.getByTestId('search-group-page');
    const options = within(group).getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('合同模板库');
    expect(options[1]).toHaveTextContent('合同台账（本地）');
  });

  it('「/」把焦点交给搜索框，Esc 关闭面板', async () => {
    vi.stubGlobal('fetch', stubFetchWith([]).fetchImpl);
    renderBox();
    const input = screen.getByTestId('global-search-input');
    expect(input).not.toHaveFocus();

    fireEvent.keyDown(window, { key: '/' });
    expect(input).toHaveFocus();
    expect(screen.getByTestId('search-idle-hint')).toHaveTextContent('输入至少 2 个字符');

    await typeKeyword('云启');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByTestId('search-idle-hint')).toBeNull();
    expect(screen.queryByTestId('search-empty')).toBeNull();
  });

  it('最近搜索在空查询时展示，可单条删除与清空', async () => {
    window.localStorage.setItem('clawhunt.recentSearches:u-state', JSON.stringify(['企业', '合同']));
    vi.stubGlobal('fetch', stubFetchWith([]).fetchImpl);
    renderBox();
    fireEvent.focus(screen.getByTestId('global-search-input'));

    const recents = screen.getByTestId('search-recents');
    expect(within(recents).getByText('企业')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '删除最近搜索 企业' }));
    expect(within(screen.getByTestId('search-recents')).queryByText('企业')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '清空' }));
    expect(screen.queryByTestId('search-recents')).toBeNull();
  });
});
