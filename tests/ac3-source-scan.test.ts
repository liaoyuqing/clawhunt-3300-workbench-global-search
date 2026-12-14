import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// 拼接出被禁止的属性名，避免本文件自身成为命中项。
const FORBIDDEN = ['dangerously', 'SetInnerHTML'].join('');

const ROOT = resolve(process.cwd());

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(tsx?|jsx?|css|html|json|md)$/.test(entry)) out.push(full);
  }
  return out;
}

function hits(text: string): number {
  return text.split(FORBIDDEN).length - 1;
}

describe('AC3：源码检索不到该 HTML 注入属性', () => {
  const files = [
    ...walk(join(ROOT, 'src')),
    ...walk(join(ROOT, 'tests')),
    ...walk(join(ROOT, 'scripts')),
    join(ROOT, 'index.html'),
    join(ROOT, 'README.md'),
  ];

  it('扫描集合非空且覆盖源码', () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.some((file) => file.endsWith('SearchDropdown.tsx'))).toBe(true);
  });

  it('全部文件命中数为 0', () => {
    const offenders = files.filter((file) => hits(readFileSync(file, 'utf8')) > 0).map((file) => file.replace(ROOT, '.'));
    expect(offenders).toEqual([]);
  });

  it('扫描器本身能命中（反向对照，证明检查不会恒为绿）', () => {
    expect(hits(`const html = { ${FORBIDDEN}: '<b>x</b>' };`)).toBe(1);
  });
});
