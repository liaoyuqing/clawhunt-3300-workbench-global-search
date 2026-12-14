import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { SectionPage } from './pages/SectionPage';
import { WORKBENCH_MENU } from './config/menu';

const sections = WORKBENCH_MENU.filter((item) => item.visible && item.path !== '/');

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        {sections.map((item) => (
          <Route key={item.key} path={item.path} element={<SectionPage title={item.label} />} />
        ))}
        <Route path="/pages/contract-templates" element={<SectionPage title="合同模板库" />} />
        <Route path="/pages/member-health" element={<SectionPage title="会员健康度看板" />} />
        <Route path="*" element={<SectionPage title="页面不存在" description="请检查链接，或从顶栏搜索重新进入。" />} />
      </Route>
    </Routes>
  );
}
