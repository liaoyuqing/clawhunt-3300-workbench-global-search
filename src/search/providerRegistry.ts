import type { SearchItem, SearchProvider } from './types';

const registry = new Map<string, SearchProvider>();

const keyOf = (provider: SearchProvider) => `${provider.type}::${provider.labelKey}`;

/**
 * 注册前端本地搜索源；同 type + labelKey 视为同一来源（后注册覆盖先注册）。
 * 返回注销函数，组件卸载时调用。
 */
export function registerSearchProvider(provider: SearchProvider): () => void {
  const key = keyOf(provider);
  registry.set(key, provider);
  return () => {
    if (registry.get(key) === provider) registry.delete(key);
  };
}

export function listSearchProviders(): SearchProvider[] {
  return Array.from(registry.values());
}

export function clearSearchProviders(): void {
  registry.clear();
}

/** 并发跑全部本地源；单个源抛错不影响其它源。 */
export async function runLocalProviders(q: string): Promise<SearchItem[]> {
  const providers = listSearchProviders();
  if (providers.length === 0) return [];
  const settled = await Promise.all(
    providers.map(async (provider) => {
      try {
        const items = await provider.search(q);
        return Array.isArray(items) ? items : [];
      } catch {
        return [];
      }
    }),
  );
  return settled.flat();
}
