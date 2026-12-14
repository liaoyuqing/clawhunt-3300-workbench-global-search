import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { SearchBox } from '../search/SearchBox';
import { registerSearchProvider } from '../search/providerRegistry';
import { createPageSearchProvider } from '../search/pageProvider';
import { CURRENT_USER, visibleMenu } from '../config/menu';

const NAV = visibleMenu(CURRENT_USER).slice(0, 5);

export function AppLayout() {
  // 顶栏搜索槽挂载时注册「页面」本地搜索源；卸载时注销。
  useEffect(() => {
    const unregister = registerSearchProvider(createPageSearchProvider(visibleMenu(CURRENT_USER)));
    return unregister;
  }, []);

  return (
    <div className="ch-app">
      <header className="ch-topbar">
        <Link to="/" className="ch-brand">
          会员空间平台<span>工作台</span>
        </Link>
        <nav className="ch-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `ch-nav__link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ch-topbar__slot" data-testid="topbar-search-slot">
          <SearchBox userId={CURRENT_USER.id} />
        </div>
        <div className="ch-topbar__user">
          <span className="ch-avatar">{CURRENT_USER.name.slice(0, 1)}</span>
          <span>{CURRENT_USER.name}</span>
        </div>
      </header>
      <main className="ch-main">
        <Outlet />
      </main>
    </div>
  );
}
