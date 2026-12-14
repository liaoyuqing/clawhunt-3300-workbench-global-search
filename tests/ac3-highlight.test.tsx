import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Highlight } from '../src/search/Highlight';
import { findRanges, normalizeRanges, splitHighlight } from '../src/search/highlightRanges';

describe('AC3：高亮由文本节点拼出', () => {
  it('命中区间渲染成 <mark>，其余部分是纯文本节点', () => {
    const { container } = render(<Highlight text="会员空间平台工作台" ranges={[{ start: 2, end: 4 }]} />);

    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(1);
    expect(marks[0].textContent).toBe('空间');

    const directTextNodes = Array.from(container.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent);
    expect(directTextNodes).toEqual(['会员', '平台工作台']);
    expect(container.textContent).toBe('会员空间平台工作台');
  });

  it('多个区间各自成节点，且相邻区间被合并（不产生空节点）', () => {
    const { container } = render(
      <Highlight
        text="云启智能科技"
        ranges={[
          { start: 0, end: 1 },
          { start: 1, end: 2 },
          { start: 4, end: 6 },
        ]}
      />,
    );
    const marks = Array.from(container.querySelectorAll('mark'));
    expect(marks.map((mark) => mark.textContent)).toEqual(['云启', '科技']);
    expect(container.querySelectorAll('mark')[0].childNodes[0].nodeType).toBe(Node.TEXT_NODE);
    expect(screen.getByText('云启')).toBeInTheDocument();
  });

  it('越界区间被裁剪、空区间被丢弃', () => {
    expect(normalizeRanges([{ start: -5, end: 2 }, { start: 3, end: 99 }, { start: 8, end: 8 }], 6)).toEqual([
      { start: 0, end: 2 },
      { start: 3, end: 6 },
    ]);
    expect(splitHighlight('abc', [])).toEqual([{ text: 'abc', hit: false }]);
    expect(splitHighlight('', [])).toEqual([]);
  });

  it('结果里的 HTML 片段按字面文本渲染，不生成元素（无注入面）', () => {
    const payload = '<img src=x onerror="alert(1)">';
    const { container } = render(<Highlight text={payload} ranges={findRanges(payload, '<img')} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe(payload);
    expect(container.querySelector('mark')?.textContent).toBe('<img');
  });

  it('大小写不敏感地找出全部命中区间', () => {
    expect(findRanges('Member-Space member', 'member')).toEqual([
      { start: 0, end: 6 },
      { start: 13, end: 19 },
    ]);
  });
});
