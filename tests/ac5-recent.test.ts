import { beforeEach, describe, expect, it } from 'vitest';
import {
  RECENT_LIMIT,
  addRecent,
  clearRecent,
  readRecent,
  recentStorageKey,
  removeRecent,
} from '../src/search/recentSearches';

const USER = 'u-test';

describe('AC5：最近搜索最多保留 10 条', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('写入 12 条后只保留最新 10 条且顺序最新在前', () => {
    for (let index = 1; index <= 12; index += 1) addRecent(USER, `关键词-${index}`);
    const list = readRecent(USER);
    expect(list).toHaveLength(RECENT_LIMIT);
    expect(list[0]).toBe('关键词-12');
    expect(list[9]).toBe('关键词-3');
    expect(list).not.toContain('关键词-1');
    expect(list).not.toContain('关键词-2');
  });

  it('重复关键词置顶而不新增计数（忽略大小写与首尾空白）', () => {
    addRecent(USER, 'Member');
    addRecent(USER, '合同');
    addRecent(USER, '  member  ');
    const list = readRecent(USER);
    expect(list).toEqual(['member', '合同']);
  });

  it('单条删除与清空', () => {
    addRecent(USER, '企业');
    addRecent(USER, '合同');
    expect(removeRecent(USER, '企业')).toEqual(['合同']);
    expect(readRecent(USER)).toEqual(['合同']);
    expect(clearRecent(USER)).toEqual([]);
    expect(window.localStorage.getItem(recentStorageKey(USER))).toBe('[]');
  });

  it('按用户隔离，损坏数据不影响读取', () => {
    addRecent('u-a', '企业');
    addRecent('u-b', '合同');
    expect(readRecent('u-a')).toEqual(['企业']);
    expect(readRecent('u-b')).toEqual(['合同']);
    window.localStorage.setItem(recentStorageKey('u-c'), '{ not json');
    expect(readRecent('u-c')).toEqual([]);
    window.localStorage.setItem(recentStorageKey('u-d'), JSON.stringify(['ok', 42, null, '  ']));
    expect(readRecent('u-d')).toEqual(['ok']);
  });
});
