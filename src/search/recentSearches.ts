const KEY_PREFIX = 'clawhunt.recentSearches';

/** 最近搜索上限：超过只保留最新 10 条。 */
export const RECENT_LIMIT = 10;

export function recentStorageKey(userId: string): string {
  return `${KEY_PREFIX}:${userId}`;
}

function resolveStorage(storage?: Storage): Storage {
  if (storage) return storage;
  return globalThis.localStorage;
}

export function readRecent(userId: string, storage?: Storage): string[] {
  try {
    const raw = resolveStorage(storage).getItem(recentStorageKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

function writeRecent(userId: string, list: string[], storage?: Storage): string[] {
  const trimmed = list.slice(0, RECENT_LIMIT);
  try {
    resolveStorage(storage).setItem(recentStorageKey(userId), JSON.stringify(trimmed));
  } catch {
    // 存储不可用（隐私模式 / 配额满）时只返回内存结果
  }
  return trimmed;
}

/** 置顶插入：同关键词（忽略大小写与首尾空白）先去重，再插到最前，最多 10 条。 */
export function addRecent(userId: string, keyword: string, storage?: Storage): string[] {
  const value = keyword.trim();
  if (!value) return readRecent(userId, storage);
  const existing = readRecent(userId, storage).filter((item) => item.toLowerCase() !== value.toLowerCase());
  return writeRecent(userId, [value, ...existing], storage);
}

export function removeRecent(userId: string, keyword: string, storage?: Storage): string[] {
  const rest = readRecent(userId, storage).filter(
    (item) => item.toLowerCase() !== keyword.trim().toLowerCase(),
  );
  return writeRecent(userId, rest, storage);
}

export function clearRecent(userId: string, storage?: Storage): string[] {
  return writeRecent(userId, [], storage);
}
