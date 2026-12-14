import { Card } from 'tdesign-react';
import { Link } from 'react-router-dom';
import { WORKBENCH_MENU, CURRENT_USER, visibleMenu } from '../config/menu';

export function HomePage() {
  const menu = visibleMenu(CURRENT_USER);
  return (
    <div className="ch-page">
      <section className="ch-hero">
        <h1>工作台外壳</h1>
        <p>
          顶栏全局搜索支持 <kbd>/</kbd> 聚焦、<kbd>方向键</kbd> 选择、<kbd>Enter</kbd> 打开、
          <kbd>Esc</kbd> 关闭；输入 2 个字符后自动搜索企业、联系人、合同、活动、知识库文档与页面。
        </p>
      </section>

      <section className="ch-cards">
        {menu.map((item) => (
          <Card key={item.key} className="ch-card" bordered>
            <h3>
              <Link to={item.path}>{item.label}</Link>
            </h3>
            <p>{item.keywords?.slice(0, 2).join(' · ') ?? '工作台模块'}</p>
          </Card>
        ))}
        <Card className="ch-card ch-card--muted" bordered>
          <h3>数据来源</h3>
          <p>
            本演示使用 MSW 内存 mock（{WORKBENCH_MENU.length} 条菜单配置，全部为虚构数据），
            不连接任何真实后端。
          </p>
        </Card>
      </section>
    </div>
  );
}
