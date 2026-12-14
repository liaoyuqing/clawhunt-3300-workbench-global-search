import type { HighlightRange } from './types';

export interface SegmentedText {
  text: string;
  hit: boolean;
}

/** 裁剪到 [0, length]、丢弃空区间、按起点排序并合并重叠区间。 */
export function normalizeRanges(ranges: HighlightRange[] | undefined, length: number): HighlightRange[] {
  if (!ranges || ranges.length === 0) return [];
  const clamped = ranges
    .map((r) => ({
      start: Math.max(0, Math.min(Math.trunc(r.start), length)),
      end: Math.max(0, Math.min(Math.trunc(r.end), length)),
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: HighlightRange[] = [];
  for (const range of clamped) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ start: range.start, end: range.end });
    }
  }
  return merged;
}

/** 把文本按区间切成文本片段，供渲染层拼成真实文本节点。 */
export function splitHighlight(text: string, ranges: HighlightRange[] | undefined): SegmentedText[] {
  const normalized = normalizeRanges(ranges, text.length);
  if (normalized.length === 0) return text.length > 0 ? [{ text, hit: false }] : [];

  const segments: SegmentedText[] = [];
  let cursor = 0;
  for (const range of normalized) {
    if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start), hit: false });
    segments.push({ text: text.slice(range.start, range.end), hit: true });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });
  return segments;
}

/** 大小写不敏感地找出全部命中区间（用于本地搜索源与 mock 数据）。 */
export function findRanges(haystack: string, needle: string): HighlightRange[] {
  const target = needle.trim();
  if (!target || !haystack) return [];
  const lowerHay = haystack.toLowerCase();
  const lowerNeedle = target.toLowerCase();
  const ranges: HighlightRange[] = [];
  let from = 0;
  for (;;) {
    const at = lowerHay.indexOf(lowerNeedle, from);
    if (at < 0) break;
    ranges.push({ start: at, end: at + target.length });
    from = at + target.length;
  }
  return ranges;
}
