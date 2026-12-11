import { BarChart3, LayoutDashboard, LogOut } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import greenHeartIcon from '../assets/Green_Heart .png';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function AppLayout() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
      isActive
        ? 'bg-tulasi-50 text-tulasi-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col">
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <NavLink to="/dashboard" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <img
                src={greenHeartIcon}
                alt="Sweety logo"
                className="h-9 w-9 rounded-xl object-contain shrink-0"
              />
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Sweety
              </span>
            </NavLink>

            <nav className="flex items-center gap-1" aria-label="Main navigation">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/reports" className={navLinkClass}>
                <BarChart3 className="h-4 w-4 shrink-0" />
                <span>Reports</span>
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <NotificationBell />
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium text-slate-800">{user?.name}</span>
              <span className="text-xs text-slate-500">{user?.email}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}