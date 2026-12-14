export interface MenuItem {
  key: string;
  label: string;
  path: string;
  visible: boolean;
  keywords?: string[];
}

/** 工作台菜单（虚构配置）。visible 表示当前用户是否有该菜单的查看权限。 */
export const WORKBENCH_MENU: MenuItem[] = [
  { key: 'dashboard', label: '工作台首页', path: '/', visible: true, keywords: ['首页', '概览', 'dashboard'] },
  { key: 'companies', label: '企业档案', path: '/companies', visible: true, keywords: ['会员企业', '企业', 'company'] },
  { key: 'contacts', label: '联系人', path: '/contacts', visible: true, keywords: ['联系人', '通讯录', 'contact'] },
  { key: 'contracts', label: '合同台账', path: '/contracts', visible: true, keywords: ['合同', '协议', 'contract'] },
  { key: 'events', label: '活动日历', path: '/events', visible: true, keywords: ['活动', '沙龙', 'event'] },
  { key: 'knowledge', label: '知识库', path: '/knowledge', visible: true, keywords: ['知识库', 'SOP', '文档', 'doc'] },
  { key: 'billing', label: '账单与结算', path: '/billing', visible: false, keywords: ['账单', '结算', 'billing'] },
  { key: 'settings', label: '系统设置', path: '/settings', visible: false, keywords: ['设置', '权限', 'settings'] },
];

export interface CurrentUser {
  id: string;
  name: string;
}

/** 演示用当前用户（虚构），最近搜索按该 id 隔离存储。 */
export const CURRENT_USER: CurrentUser = { id: 'u-demo-1001', name: '演示账号' };

export function visibleMenu(user: CurrentUser, menu: MenuItem[] = WORKBENCH_MENU): MenuItem[] {
  void user;
  return menu.filter((item) => item.visible);
}
