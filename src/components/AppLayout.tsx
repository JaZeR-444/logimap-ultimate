import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Layers } from '../icons';
import { useMappingContext } from '../context/MappingContext';

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Studio', path: '/studio' },
  { label: 'Library', path: '/library' },
];

export function AppLayout() {
  const location = useLocation();
  const mappingContext = useMappingContext();
  const studioActive = location.pathname.startsWith('/studio');

  return (
    <div className="app-frame min-h-screen text-slate-200 font-sans selection:bg-blue-500 selection:text-white">
      <header className="top-nav glass-panel-enhanced">
        <NavLink to="/" className="top-nav__brand">
          <span className="top-nav__logo">
            <Layers size={24} />
          </span>
          <div>
            <strong>LogiMap Ultimate</strong>
            <p>by JaZeR</p>
          </div>
        </NavLink>
        <nav className="top-nav__links" aria-label="Primary">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `top-nav__link ${isActive ? 'is-active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="top-nav__cta">
          {studioActive ? (
            <div className="top-nav__status">
              <div>
                <p className="top-nav__status-label">Mapped</p>
                <strong>
                  {mappingContext.mappingCount} / {mappingContext.totalTargets}
                </strong>
              </div>
              <div>
                <p className="top-nav__status-label">Last saved</p>
                <span>{mappingContext.lastSavedLabel ?? '—'}</span>
              </div>
              {mappingContext.onSaveSnapshot && (
                <button type="button" className="btn-outline-cyan top-nav__status-btn" onClick={mappingContext.onSaveSnapshot}>
                  Save snapshot
                </button>
              )}
            </div>
          ) : (
            <NavLink to="/studio" className="btn-gradient">
              Start mapping
            </NavLink>
          )}
        </div>
      </header>

      <main className="app-main custom-scrollbar">
        <Outlet />
      </main>
    </div>
  );
}
