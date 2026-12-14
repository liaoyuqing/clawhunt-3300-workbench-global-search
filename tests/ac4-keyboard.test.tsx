import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from '../src/search/SearchBox';
import { LocationProbe, stubFetchWith } from './helpers';
import type { SearchGroup } from '../src/search/types';

const GROUPS: SearchGroup[] = [
  {
    type: 'company',
    items: [
      { id: 'c-01', type: 'company', title: '云启智能科技', subtitle: '智能制造', url: '/companies/c-01', highlights: [] },
      { id: 'c-02', type: 'company', title: '云启数据服务', subtitle: '数据服务', url: '/companies/c-02', highlights: [] },
      { id: 'c-03', type: 'company', title: '云启精密制造', subtitle: '精密制造', url: '/companies/c-03', highlights: [] },
    ],
  },
];

async function typeKeyword(value: string) {
  const input = screen.getByTestId('global-search-input');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(320);
  });
  await act(async () => {});
  return input;
}

describe('AC4：上下键与回车选中并跳转', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('ArrowDown 逐条下移、ArrowUp 回退，Enter 跳到该结果 url', async () => {
    const stub = stubFetchWith(GROUPS);
    vi.stubGlobal('fetch', stub.fetchImpl);
    render(
      <MemoryRouter>
        <SearchBox userId="u-test" />
        <LocationProbe />
      </MemoryRouter>,
    );

    const input = await typeKeyword('云启');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveAttribute('aria-selected', 'false');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByTestId('location')).toHaveTextContent('/companies/c-02');
    expect(screen.queryByRole('option')).toBeNull();
  });

  it('ArrowUp 从无选中开始时落到最后一条，并支持循环', async () => {
    const stub = stubFetchWith(GROUPS);
    vi.stubGlobal('fetch', stub.fetchImpl);
    render(
      <MemoryRouter>
        <SearchBox userId="u-test" />
        <LocationProbe />
      </MemoryRouter>,
    );
    const input = await typeKeyword('云启');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByTestId('location')).toHaveTextContent('/companies/c-01');
  });

  it('Esc 关闭面板；无选中项时 Enter 进入全部结果页', async () => {
    const stub = stubFetchWith(GROUPS);
    vi.stubGlobal('fetch', stub.fetchImpl);
    render(
      <MemoryRouter>
        <SearchBox userId="u-test" />
        <LocationProbe />
      </MemoryRouter>,
    );
    const input = await typeKeyword('云启');

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('option')).toBeNull();

    fireEvent.change(input, { target: { value: '云启' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    await act(async () => {});
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByTestId('location')).toHaveTextContent('/search?q=%E4%BA%91%E5%90%AF');
  });
});
