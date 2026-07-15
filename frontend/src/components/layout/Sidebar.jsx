import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Calendar,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';
import Logo from '@/components/common/Logo';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/topics', label: 'Topics', icon: BookOpen },
  { to: '/app/subjects', label: 'Subjects', icon: Layers },
  { to: '/app/calendar', label: 'Calendar', icon: Calendar },
  { to: '/app/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

function NavItem({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-primary text-white shadow-soft'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
        }`
      }
    >
      <Icon size={19} />
      {label}
    </NavLink>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/70 bg-white p-4 transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center justify-between px-1.5">
          <Logo />
          <button onClick={onClose} className="btn-ghost p-1.5 lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <NavItem key={item.to} {...item} onNavigate={onClose} />
          ))}
        </nav>

        <div className="rounded-card bg-primary/5 p-4 text-xs text-slate-500 dark:bg-slate-800">
          <p className="font-semibold text-primary">1-4-7 rule</p>
          <p className="mt-1">Revise on day 1, 4, and 7 to lock in memory.</p>
        </div>
      </aside>
    </>
  );
}
