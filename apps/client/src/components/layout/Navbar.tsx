import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api';
import { NotificationBell } from '../features/NotificationBell';
import { Terminal, LogOut } from 'lucide-react';

export function Navbar() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {}
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 bg-white border-b border-border h-16 flex items-center justify-between px-6 z-20 w-full select-none">
      {/* Mobile-only logo */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="bg-accent text-white p-1.5 rounded-lg">
          <Terminal className="h-4 w-4" />
        </div>
        <span className="font-bold text-base text-ink tracking-tight">DevConnect</span>
      </div>

      {/* Desktop spacing */}
      <div className="hidden lg:block text-sm font-semibold text-ink-muted">
        Workspace Mode — Connecting Builders
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-2">
        <NotificationBell />
        
        {/* Mobile logout option */}
        <button
          onClick={handleLogout}
          title="Log out"
          className="lg:hidden p-2 rounded-lg text-ink-muted hover:bg-red-50 hover:text-danger transition-colors focus:outline-none"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
