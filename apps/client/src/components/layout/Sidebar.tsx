import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api';
import { Avatar } from '../ui/Avatar';
import { useToast } from '../../hooks/useToast';
import {
  LogOut,
  Terminal,
  FileCode,
  GitBranch,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clean up local store even if network fails
    }
    logout();
    addToast('Logged out successfully', 'info');
    navigate('/login');
  };

  const navItems = [
    { label: 'dashboard.tsx', path: '/', ext: 'TSX', color: 'text-blue-500' },
    { label: 'discover.ts', path: '/discover', ext: 'TS', color: 'text-cyan-500' },
    { label: 'connections.json', path: '/connections', ext: 'JSON', color: 'text-yellow-500' },
    { label: 'blog.md', path: '/blog', ext: 'MD', color: 'text-emerald-500' },
    { label: 'profile.yaml', path: `/profile/${user?.username}`, ext: 'YAML', color: 'text-rose-500' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen bg-[#0b0f19] border-r border-slate-800 fixed left-0 top-0 select-none z-30 font-mono text-xs text-slate-400">
      {/* IDE Header / Project Explorer */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80 bg-[#080b13]">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-accent" />
          <span className="font-bold text-[11px] text-slate-300 uppercase tracking-widest">
            Project Explorer
          </span>
        </div>
        <div className="flex gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
        </div>
      </div>

      {/* Directory Folder Node (VSC style) */}
      <div className="px-5 pt-4 text-left">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 select-none">
          src / pages
        </span>
      </div>

      {/* Navigation Files */}
      <nav className="flex-1 px-3 py-2 space-y-1 text-left">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between px-3 py-2.5 rounded-lg border transition-all duration-150 group font-mono',
                isActive
                  ? 'bg-slate-800/50 border-slate-700/80 text-white font-bold shadow-sm'
                  : 'border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
              )
            }
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <FileCode className={cn('h-4 w-4 shrink-0 transition-transform group-hover:scale-105', item.color)} />
              <span className="truncate">{item.label}</span>
            </div>
            <span className="text-[9px] font-bold opacity-30 group-hover:opacity-60 transition-opacity">
              {item.ext}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Workspace Active Git Branch */}
      <div className="px-5 py-2.5 border-t border-b border-slate-800/60 bg-[#080b13] flex items-center gap-2 text-slate-500 text-[10px] select-none">
        <GitBranch className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
        <span>git branch:</span>
        <span className="text-slate-300 font-bold">main</span>
      </div>

      {/* User profile footer (handcrafted terminal theme) */}
      {user && (
        <div className="p-4 bg-[#080b13] border-t border-slate-800 flex items-center justify-between gap-3 font-mono">
          <NavLink to={`/profile/${user.username}`} className="flex items-center gap-2.5 overflow-hidden group">
            <Avatar user={user} size="sm" className="border-slate-800 group-hover:border-slate-600 transition-colors" />
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold text-slate-200 truncate leading-tight group-hover:text-accent transition-colors">
                {user.displayName}
              </span>
              <span className="text-[10px] text-slate-500 truncate mt-0.5">
                login: @{user.username}
              </span>
            </div>
          </NavLink>
          <button
            onClick={handleLogout}
            title="Disconnect Terminal Session"
            className="p-2 rounded-lg text-slate-500 hover:bg-red-950/30 hover:text-danger transition-colors focus:outline-none"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
