#!/usr/bin/env node
// 源码检索：断言仓库源码里没有 React 的 HTML 注入属性。
// 属性名在运行时拼接，避免本脚本自身成为命中项。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const NEEDLE = ['dangerously', 'SetInnerHTML'].join('');
const DISPLAY = 'dangerouslySet' + '<' + '...' + '>' + 'InnerHTML';

const ROOT = process.cwd();
const TARGETS = ['src', 'tests', 'scripts'];
const EXTS = /\.(tsx?|jsx?|css|html|json|md)$/;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (EXTS.test(entry)) out.push(full);
  }
  return out;
}

const files = [];
for (const target of TARGETS) {
  try {
    files.push(...walk(join(ROOT, target)));
  } catch {
    // 目录不存在时跳过
  }
}
files.push(join(ROOT, 'index.html'));
files.push(join(ROOT, 'README.md'));

let hits = 0;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const count = text.split(NEEDLE).length - 1;
  if (count > 0) {
    hits += count;
    console.log(`HIT ${relative(ROOT, file)} x${count}`);
  }
}

console.log(`NEEDLE=${DISPLAY} (assembled at runtime)`);
console.log(`SCAN_FILES=${files.length} HITS=${hits}`);
console.log(hits === 0 ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(hits === 0 ? 0 : 1);
