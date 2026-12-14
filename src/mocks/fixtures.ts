import { findRanges } from '../search/highlightRanges';
import { SEARCH_TYPES, type SearchGroup, type SearchItem, type SearchType } from '../search/types';

interface FixtureItem {
  id: string;
  type: SearchType;
  title: string;
  subtitle: string;
  url: string;
  keywords: string[];
}

/** 全部为虚构数据，不含任何真实企业或个人信息。 */
const FIXTURE_ITEMS: FixtureItem[] = [
  { id: 'c-01', type: 'company', title: '云启智能科技', subtitle: '智能制造 · 苏州工业园区', url: '/companies/c-01', keywords: ['智能工厂', '自动化产线'] },
  { id: 'c-02', type: 'company', title: '星河数据服务', subtitle: '数据服务 · 北京朝阳', url: '/companies/c-02', keywords: ['数据治理', '指标平台'] },
  { id: 'c-03', type: 'company', title: '蓝湾供应链', subtitle: '供应链 · 上海临港', url: '/companies/c-03', keywords: ['仓储', '冷链'] },
  { id: 'c-04', type: 'company', title: '恒益精密制造', subtitle: '精密制造 · 宁波北仑', url: '/companies/c-04', keywords: ['模具', '零部件'] },
  { id: 'c-05', type: 'company', title: '北辰新能源', subtitle: '储能 · 合肥高新', url: '/companies/c-05', keywords: ['储能', '光伏'] },
  { id: 'c-06', type: 'company', title: '澄明医疗器械', subtitle: '医疗器械 · 苏州生物园', url: '/companies/c-06', keywords: ['影像设备', '注册证'] },
  { id: 'c-07', type: 'company', title: '木野文创', subtitle: '文化创意 · 杭州西湖', url: '/companies/c-07', keywords: ['设计', '文创'] },
  { id: 'c-08', type: 'company', title: '拓远物流', subtitle: '物流 · 武汉东西湖', url: '/companies/c-08', keywords: ['干线运输', '仓配'] },
  { id: 'c-09', type: 'company', title: '海若生物', subtitle: '生物医药 · 上海张江', url: '/companies/c-09', keywords: ['试剂', '实验室'] },
  { id: 'c-10', type: 'company', title: '嘉合食品', subtitle: '食品加工 · 青岛城阳', url: '/companies/c-10', keywords: ['预制菜', '工厂'] },
  { id: 'c-11', type: 'company', title: '同衡建筑设计', subtitle: '建筑设计 · 成都天府', url: '/companies/c-11', keywords: ['园区规划', '方案设计'] },
  { id: 'c-12', type: 'company', title: '拾光教育科技', subtitle: '教育科技 · 广州天河', url: '/companies/c-12', keywords: ['企业培训', '课程'] },

  { id: 'p-01', type: 'contact', title: '陈亦舟', subtitle: '云启智能科技 · 战略合作总监', url: '/contacts/p-01', keywords: ['战略', '合作'] },
  { id: 'p-02', type: 'contact', title: '林可', subtitle: '星河数据服务 · 客户成功经理', url: '/contacts/p-02', keywords: ['客户成功'] },
  { id: 'p-03', type: 'contact', title: '周予安', subtitle: '蓝湾供应链 · 采购负责人', url: '/contacts/p-03', keywords: ['采购'] },
  { id: 'p-04', type: 'contact', title: '高远', subtitle: '恒益精密制造 · 总经理', url: '/contacts/p-04', keywords: ['决策人'] },
  { id: 'p-05', type: 'contact', title: '沈青禾', subtitle: '北辰新能源 · 政府事务', url: '/contacts/p-05', keywords: ['政府事务'] },
  { id: 'p-06', type: 'contact', title: '苏航', subtitle: '澄明医疗器械 · 渠道经理', url: '/contacts/p-06', keywords: ['渠道'] },
  { id: 'p-07', type: 'contact', title: '唐棠', subtitle: '木野文创 · 品牌总监', url: '/contacts/p-07', keywords: ['品牌'] },
  { id: 'p-08', type: 'contact', title: '罗嘉', subtitle: '拓远物流 · 运营总监', url: '/contacts/p-08', keywords: ['运营'] },
  { id: 'p-09', type: 'contact', title: '何芷', subtitle: '海若生物 · 商务拓展', url: '/contacts/p-09', keywords: ['商务'] },
  { id: 'p-10', type: 'contact', title: '顾承', subtitle: '嘉合食品 · 供应链经理', url: '/contacts/p-10', keywords: ['供应链'] },

  { id: 'k-01', type: 'contract', title: '云启智能科技 2026 年度会员服务协议', subtitle: 'MSA-2026-0041 · 生效中', url: '/contracts/k-01', keywords: ['会员服务', '年度'] },
  { id: 'k-02', type: 'contract', title: '星河数据服务 云资源框架采购合同', subtitle: 'PO-2026-0118 · 待续签', url: '/contracts/k-02', keywords: ['采购', '框架'] },
  { id: 'k-03', type: 'contract', title: '蓝湾供应链 场地长期使用协议', subtitle: 'LA-2025-0092 · 生效中', url: '/contracts/k-03', keywords: ['场地', '长期'] },
  { id: 'k-04', type: 'contract', title: '恒益精密制造 品牌联合推广合同', subtitle: 'MK-2026-0007 · 已归档', url: '/contracts/k-04', keywords: ['推广', '联合'] },
  { id: 'k-05', type: 'contract', title: '澄明医疗器械 会员升级补充协议', subtitle: 'MSA-2026-0055 · 生效中', url: '/contracts/k-05', keywords: ['升级', '补充'] },
  { id: 'k-06', type: 'contract', title: '北辰新能源 战略合作备忘录', subtitle: 'MOU-2026-0003 · 草签', url: '/contracts/k-06', keywords: ['战略', '备忘录'] },

  { id: 'e-01', type: 'event', title: '2026 春季会员沙龙：产业链对接', subtitle: '03-18 · 上海 · 已结束', url: '/events/e-01', keywords: ['沙龙', '对接'] },
  { id: 'e-02', type: 'event', title: '智能制造专题闭门会', subtitle: '04-09 · 苏州 · 报名中', url: '/events/e-02', keywords: ['智能制造', '闭门会'] },
  { id: 'e-03', type: 'event', title: '财务合规工作坊（第三期）', subtitle: '04-22 · 线上 · 报名中', url: '/events/e-03', keywords: ['财务', '合规'] },
  { id: 'e-04', type: 'event', title: '会员企业开放日：蓝湾供应链', subtitle: '05-15 · 上海临港 · 筹备中', url: '/events/e-04', keywords: ['开放日', '供应链'] },
  { id: 'e-05', type: 'event', title: '年度会员大会', subtitle: '06-26 · 上海 · 筹备中', url: '/events/e-05', keywords: ['年度', '大会'] },
  { id: 'e-06', type: 'event', title: '数据合规与隐私保护分享会', subtitle: '07-10 · 线上 · 筹备中', url: '/events/e-06', keywords: ['数据合规', '隐私'] },

  { id: 'd-01', type: 'doc', title: '会员准入与尽调 SOP', subtitle: '知识库 / 流程 · 更新于 2026-02', url: '/knowledge/d-01', keywords: ['准入', '尽调'] },
  { id: 'd-02', type: 'doc', title: '合同评审流程 v3', subtitle: '知识库 / 流程 · 更新于 2026-01', url: '/knowledge/d-02', keywords: ['合同', '评审'] },
  { id: 'd-03', type: 'doc', title: '客户拜访纪要模板', subtitle: '知识库 / 模板 · 更新于 2025-12', url: '/knowledge/d-03', keywords: ['拜访', '纪要'] },
  { id: 'd-04', type: 'doc', title: '商机流转字段说明', subtitle: '知识库 / 数据字典 · 更新于 2026-03', url: '/knowledge/d-04', keywords: ['商机', '字段'] },
  { id: 'd-05', type: 'doc', title: '活动执行检查清单', subtitle: '知识库 / 清单 · 更新于 2026-02', url: '/knowledge/d-05', keywords: ['活动', '执行'] },
  { id: 'd-06', type: 'doc', title: '会员服务分级说明', subtitle: '知识库 / 制度 · 更新于 2025-11', url: '/knowledge/d-06', keywords: ['分级', '服务'] },

  { id: 'g-01', type: 'page', title: '合同模板库', subtitle: '页面 · 合同中心', url: '/pages/contract-templates', keywords: ['模板', '合同'] },
  { id: 'g-02', type: 'page', title: '会员健康度看板', subtitle: '页面 · 数据看板', url: '/pages/member-health', keywords: ['健康度', '看板'] },
];

function matchScore(item: FixtureItem, needle: string): number | null {
  const lower = needle.toLowerCase();
  if (item.title.toLowerCase().includes(lower)) return 3;
  if (item.subtitle.toLowerCase().includes(lower)) return 2;
  if (item.keywords.some((word) => word.toLowerCase().includes(lower))) return 1;
  return null;
}

function toSearchItem(item: FixtureItem, needle: string): SearchItem {
  const highlights = [
    ...findRanges(item.title, needle).map((range) => ({ ...range, field: 'title' as const })),
    ...findRanges(item.subtitle, needle).map((range) => ({ ...range, field: 'subtitle' as const })),
  ];
  return {
    id: item.id,
    type: item.type,
    title: item.title,
    subtitle: item.subtitle,
    url: item.url,
    highlights,
  };
}

export interface SearchFixtureOptions {
  types?: SearchType[];
  limit?: number;
}

/** 与 GET /api/search 的 mock 行为一致：按类型分组、每组最多 limit 条。 */
export function searchFixture(q: string, options: SearchFixtureOptions = {}): SearchGroup[] {
  const needle = q.trim();
  const limit = Math.max(1, Math.min(options.limit ?? 5, 50));
  const allowed = options.types && options.types.length > 0 ? new Set(options.types) : null;
  if (needle.length < 2) return [];

  const scored = FIXTURE_ITEMS.filter((item) => (allowed ? allowed.has(item.type) : true))
    .map((item) => ({ item, score: matchScore(item, needle) }))
    .filter((entry): entry is { item: FixtureItem; score: number } => entry.score !== null)
    .sort((a, b) => b.score - a.score);

  return SEARCH_TYPES.map((type) => ({
    type,
    items: scored
      .filter((entry) => entry.item.type === type)
      .slice(0, limit)
      .map((entry) => toSearchItem(entry.item, needle)),
  })).filter((group) => group.items.length > 0);
}
