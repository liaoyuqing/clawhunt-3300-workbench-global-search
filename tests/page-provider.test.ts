import { describe, expect, it } from 'vitest';
import { createPageSearchProvider } from '../src/search/pageProvider';
import { CURRENT_USER, WORKBENCH_MENU, visibleMenu } from '../src/config/menu';

describe('内置「页面」本地搜索源', () => {
  const provider = createPageSearchProvider(visibleMenu(CURRENT_USER));

  it('只匹配当前用户可见的菜单项', () => {
    const visible = provider.search('合同');
    expect(visible.map((entry) => entry.title)).toContain('合同台账');

    const hidden = provider.search('账单');
    expect(hidden).toHaveLength(0);

    const hiddenSettings = provider.search('系统设置');
    expect(hiddenSettings).toHaveLength(0);
  });

  it('结果字段完整：id/type/title/subtitle/url/highlights', () => {
    const [first] = provider.search('企业');
    expect(first).toMatchObject({ type: 'page' });
    expect(first.id).toBe('page:companies');
    expect(first.url).toBe('/companies');
    expect(first.subtitle).toBe('工作台页面');
    expect(first.highlights[0]).toEqual({ start: 0, end: 2, field: 'title' });
  });

  it('关键词（菜单别名）也能命中，且最多返回 5 条', () => {
    expect(provider.search('SOP').map((entry) => entry.title)).toEqual(['知识库']);
    const many = createPageSearchProvider(WORKBENCH_MENU.map((entry) => ({ ...entry, visible: true })));
    expect(many.search('e').length).toBeLessThanOrEqual(5);
  });

  it('空关键词返回空数组', () => {
    expect(provider.search('   ')).toEqual([]);
  });
});
