import {
  Activity,
  Brain,
  Code2,
  Compass,
  Database,
  Menu,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Toast from './Toast';

const NAV_ITEMS = [
  { to: '/', label: 'Diagnostics', icon: Activity, exact: true },
  { to: '/practice', label: 'Practice Plan', icon: Compass },
  { to: '/optimizer', label: 'Code Optimizer', icon: Code2 },
  { to: '/revisions', label: 'Revision Queue', icon: Brain, showDue: true },
];

export default function Layout() {
  const { username, profile, profileLoading, health, dueCount, loadProfile } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickUser, setQuickUser] = useState('');
  const navigate = useNavigate();

  const handleQuickLookup = (e) => {
    e.preventDefault();
    const cleaned = quickUser.trim();
    if (!cleaned) return;
    loadProfile(cleaned);
    setQuickUser('');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-canvas text-slate-100 flex">
      {/* Mobile backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-borderline bg-surface flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-borderline">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pulse/15 border border-pulse/30 text-pulse-bright shadow-glow">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                Leet<span className="text-pulse-bright">Pulse</span>
              </p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
                AI DSA Engine
              </p>
            </div>
          </NavLink>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-elevated hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, exact, showDue }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-pulse/15 text-pulse-bright border border-pulse/25'
                    : 'text-slate-400 border border-transparent hover:bg-elevated hover:text-slate-100'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {showDue && dueCount > 0 ? (
                <span className="rounded-full bg-amber-500/20 border border-amber-500/35 px-2 py-0.5 text-[11px] font-mono font-semibold text-amber-300">
                  {dueCount}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        {/* System status card */}
        <div className="p-3 border-t border-borderline space-y-2.5">
          <div className="rounded-lg border border-borderline bg-canvas/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-pulse-bright" />
                Gemini Engine
              </span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                  health?.ai?.configured
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {health?.ai?.configured ? 'LIVE' : 'DEMO'}
              </span>
            </div>
            <p className="font-mono text-[11px] text-slate-500 truncate">
              {health?.ai?.primaryModel || 'gemini-helium'}
            </p>
            <div className="flex items-center justify-between text-xs pt-1 border-t border-borderline/70">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Database className="h-3.5 w-3.5 text-sky-400" />
                Storage
              </span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                  health?.db?.mode === 'mongodb'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-slate-700/60 text-slate-300'
                }`}
              >
                {health?.db?.mode === 'mongodb' ? 'MONGODB' : 'MEMORY'}
              </span>
            </div>
          </div>
          <p className="px-1 text-[11px] text-slate-500 leading-snug">
            Active profile: <span className="font-mono text-slate-300">{username}</span>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 border-b border-borderline bg-canvas/85 backdrop-blur-md px-4 lg:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-borderline bg-surface p-2 text-slate-300 hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleQuickLookup} className="hidden sm:flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  value={quickUser}
                  onChange={(e) => setQuickUser(e.target.value)}
                  placeholder="Switch LeetCode username..."
                  className="w-60 rounded-lg border border-borderline bg-surface pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-pulse"
                />
              </div>
              <button type="submit" className="btn-secondary !py-1.5 !px-3 !text-xs">
                Load
              </button>
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {profile ? (
              <span
                className={`badge font-mono ${
                  profile.source === 'live'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    profile.source === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {profile.source === 'live' ? 'Live LeetCode' : 'Mock Fallback'}
              </span>
            ) : null}

            <button
              onClick={() => loadProfile(username, { refresh: true })}
              disabled={profileLoading}
              className="btn-secondary !py-1.5 !px-2.5 !text-xs"
              title="Refresh profile data (bypass cache)"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${profileLoading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Sync</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Toast />
    </div>
  );
}
