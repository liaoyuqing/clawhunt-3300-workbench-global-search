import { splitHighlight } from './highlightRanges';
import type { HighlightRange } from './types';

export interface HighlightProps {
  text: string;
  ranges?: HighlightRange[];
}

/**
 * 关键词高亮：按命中区间把文本切成片段，命中片段用 <mark> 包住。
 * 全程只生成文本节点，不使用 innerHTML 注入。
 */
export function Highlight({ text, ranges }: HighlightProps) {
  const segments = splitHighlight(text, ranges);
  return (
    <>
      {segments.map((segment, index) =>
        segment.hit ? (
          <mark key={`hit-${index}`} className="ch-highlight" data-testid="search-highlight">
            {segment.text}
          </mark>
        ) : (
          segment.text
        ),
      )}
    </>
  );
}
