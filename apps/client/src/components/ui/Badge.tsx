import { cn } from '../../utils/cn';

type Color = 'blue' | 'green' | 'gray' | 'orange';

const colors: Record<Color, string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  green: 'bg-green-50 text-green-700 border-green-200',
  gray: 'bg-slate-100 text-slate-700 border-slate-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
};

export function Badge({
  children,
  color = 'gray',
  className,
}: {
  children: React.ReactNode;
  color?: Color;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border font-mono select-none tracking-tight',
        colors[color],
        className
      )}
    >
      {children}
    </span>
  );
}
