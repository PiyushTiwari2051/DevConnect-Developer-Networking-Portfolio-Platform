import { cn } from '../../utils/cn';

interface AvatarProps {
  user: {
    displayName: string;
    avatarUrl?: string | null;
  };
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

function getInitials(name: string): string {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Avatar({ user, size = 'md', className }: AvatarProps) {
  return user.avatarUrl ? (
    <img
      src={user.avatarUrl}
      alt={user.displayName}
      className={cn('rounded-full object-cover aspect-square border border-border shadow-sm', sizes[size], className)}
    />
  ) : (
    <div
      className={cn(
        'rounded-full bg-accent text-white font-bold flex items-center justify-center select-none uppercase border border-border shadow-sm',
        sizes[size],
        className
      )}
    >
      {getInitials(user.displayName)}
    </div>
  );
}
