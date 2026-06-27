import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Home, Compass, Users, BookOpen, User as UserIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

export function BottomBar() {
  const { user } = useAuthStore();

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Discover', path: '/discover', icon: Compass },
    { label: 'Connections', path: '/connections', icon: Users },
    { label: 'Blog', path: '/blog', icon: BookOpen },
    { label: 'Profile', path: `/profile/${user?.username}`, icon: UserIcon },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-border flex items-center justify-around z-30 select-none px-2 shadow-[0_-1px_3px_0_rgba(0,0,0,0.05)]">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center flex-1 h-full text-ink-muted transition-colors gap-1",
              isActive ? "text-accent font-bold" : "hover:text-ink"
            )
          }
        >
          <item.icon className="h-5 w-5 shrink-0" />
          <span className="text-[10px] leading-none">{item.label}</span>
        </NavLink>
      ))}
    </div>
  );
}
