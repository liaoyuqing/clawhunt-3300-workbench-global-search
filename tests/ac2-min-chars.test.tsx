import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from '../src/search/SearchBox';
import { createControlledFetch } from './helpers';

describe('AC2：输入 1 个字时不发请求', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(['企', 'a'])('单字符 %s 触发后等待 1 秒仍无请求', async (char) => {
    const controlled = createControlledFetch();
    vi.stubGlobal('fetch', controlled.fetchImpl);
    render(
      <MemoryRouter>
        <SearchBox userId="u-test" />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId('global-search-input'), { target: { value: char } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(controlled.calls).toHaveLength(0);
    expect(screen.getByTestId('search-hint')).toHaveTextContent('再输入 1 个字符开始搜索');
  });

  it('输入第 2 个字符后才发请求', async () => {
    const controlled = createControlledFetch();
    vi.stubGlobal('fetch', controlled.fetchImpl);
    render(
      <MemoryRouter>
        <SearchBox userId="u-test" />
      </MemoryRouter>,
    );
    const input = screen.getByTestId('global-search-input');

    fireEvent.change(input, { target: { value: '云' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(controlled.calls).toHaveLength(0);

    fireEvent.change(input, { target: { value: '云启' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    expect(controlled.calls).toHaveLength(1);
  });
});
