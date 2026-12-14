import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from '../src/search/SearchBox';
import { createControlledFetch } from './helpers';
import type { SearchGroup } from '../src/search/types';

const RESULT: SearchGroup[] = [
  {
    type: 'company',
    items: [
      { id: 'c-01', type: 'company', title: '云启智能科技', subtitle: '智能制造', url: '/companies/c-01', highlights: [{ start: 0, end: 1 }] },
    ],
  },
];

function renderBox() {
  return render(
    <MemoryRouter>
      <SearchBox userId="u-test" />
    </MemoryRouter>,
  );
}

describe('AC1：连续 3 次输入只有最后一次请求未被取消', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('三次输入各触发一次请求，前两次 AbortSignal 已中止，第三次完成', async () => {
    const controlled = createControlledFetch();
    vi.stubGlobal('fetch', controlled.fetchImpl);
    renderBox();
    const input = screen.getByTestId('global-search-input');

    fireEvent.change(input, { target: { value: '云启' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    fireEvent.change(input, { target: { value: '云启智' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    fireEvent.change(input, { target: { value: '云启智能' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });

    expect(controlled.calls).toHaveLength(3);
    expect(decodeURIComponent(controlled.calls[0].url)).toContain('q=云启');
    expect(decodeURIComponent(controlled.calls[1].url)).toContain('q=云启智');
    expect(decodeURIComponent(controlled.calls[2].url)).toContain('q=云启智能');
    expect(controlled.calls[2].url).toContain('limit=5');

    expect(controlled.calls[0].signal?.aborted).toBe(true);
    expect(controlled.calls[1].signal?.aborted).toBe(true);
    expect(controlled.calls[2].signal?.aborted).toBe(false);

    await act(async () => {
      controlled.calls[2].resolve(RESULT);
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(screen.getByTestId('search-group-company')).toHaveTextContent('云启智能科技');
  });

  it('真·快速连打（未跨过防抖）只发一次请求，且是最新关键词', async () => {
    const controlled = createControlledFetch();
    vi.stubGlobal('fetch', controlled.fetchImpl);
    renderBox();
    const input = screen.getByTestId('global-search-input');

    fireEvent.change(input, { target: { value: '云' } });
    fireEvent.change(input, { target: { value: '云启' } });
    fireEvent.change(input, { target: { value: '云启智能' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });

    expect(controlled.calls).toHaveLength(1);
    expect(decodeURIComponent(controlled.calls[0].url)).toContain('q=云启智能');
  });
});
