import { NavLink, useNavigate } from 'react-router-dom';
import { Button } from 'tdesign-react';
import { navItems } from '../data/site';

export function SiteHeader() {
  const navigate = useNavigate();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <rect x="2" y="2" width="36" height="36" rx="10" fill="#f0c05a" />
            <path d="M11 27V14l9-5 9 5v13" fill="none" stroke="#0d2b2a" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M16 27v-8h8v8" fill="none" stroke="#0d2b2a" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
          <span>
            青屿会员空间
            <span className="brand-sub">Qingyu Commons</span>
            <span className="sr-only">，返回首页</span>
          </span>
        </NavLink>

        <nav className="primary-nav" aria-label="主导航">
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className="nav-link">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <Button className="btn btn-accent header-cta" onClick={() => navigate('/booking')}>
            预约参观
          </Button>
        </div>
      </div>
    </header>
  );
}