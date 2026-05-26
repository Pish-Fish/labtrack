import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import {
  IconDashboard,
  IconAssets,
  IconScan,
  IconWrench,
  IconAudit,
  IconLogout,
} from '../ui/icons';

const nav = [
  { to: '/', label: 'Dashboard', Icon: IconDashboard },
  { to: '/assets', label: 'Assets', Icon: IconAssets },
  { to: '/scan', label: 'QR Scan', Icon: IconScan },
  { to: '/maintenance', label: 'Maintenance', Icon: IconWrench },
  { to: '/audit', label: 'Audit Trail', Icon: IconAudit },
];

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/assets': 'Asset Inventory',
  '/scan': 'QR Scanner',
  '/maintenance': 'Maintenance',
  '/audit': 'Audit Trail',
};

function getPageTitle(pathname) {
  if (pathname.startsWith('/assets/') && pathname !== '/assets') return 'Asset Details';
  return PAGE_TITLES[pathname] || 'LabTrack';
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pageTitle = getPageTitle(pathname);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      <aside className="w-64 bg-surface-sidebar flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-900/30">
              <span className="text-white text-sm font-bold">LT</span>
            </div>
            <div>
              <p className="font-semibold text-white text-sm tracking-tight">LabTrack</p>
              <p className="text-[11px] text-slate-400">USA Asset Management</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={isActive ? 'text-brand-300' : ''} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition"
          >
            <IconLogout />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 shrink-0 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center px-6 lg:px-8">
          <p className="text-sm font-medium text-slate-500">{pageTitle}</p>
        </header>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
