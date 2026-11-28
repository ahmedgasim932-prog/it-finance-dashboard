/**
 * Badge Component
 */

import { cn } from '../../lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-navy-700 text-navy-200 border-navy-600',
    success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    danger: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    gold: 'bg-gold-500/20 text-gold-400 border-gold-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
    lg: 'px-3 py-1.5 text-base gap-2',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium border',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            variant === 'success' && 'bg-emerald-400',
            variant === 'warning' && 'bg-amber-400',
            variant === 'danger' && 'bg-red-400',
            variant === 'info' && 'bg-blue-400',
            variant === 'gold' && 'bg-gold-400',
            variant === 'emerald' && 'bg-emerald-400',
            variant === 'default' && 'bg-navy-400',
          )}
        />
      )}
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: 'approved' | 'pending';
  size?: 'sm' | 'md' | 'lg';
  locale?: 'ar' | 'en';
}

export function StatusBadge({ status, size = 'md', locale = 'ar' }: StatusBadgeProps) {
  const labels = {
    approved: { ar: 'معتمد', en: 'Approved' },
    pending: { ar: 'بانتظار الاعتماد', en: 'Pending Approval' },
  };

  return (
    <Badge
      variant={status === 'approved' ? 'success' : 'warning'}
      size={size}
      dot
    >
      {labels[status][locale]}
    </Badge>
  );
}

interface RoleBadgeProps {
  role: 'chief' | 'member';
  size?: 'sm' | 'md' | 'lg';
  locale?: 'ar' | 'en';
}

export function RoleBadge({ role, size = 'md', locale = 'ar' }: RoleBadgeProps) {
  const configs = {
    chief: { label: { ar: 'رئيس المكتب', en: 'Chief' }, variant: 'gold' as const, icon: '👑' },
    member: { label: { ar: 'عضو', en: 'Member' }, variant: 'emerald' as const, icon: '👤' },
  };

  const config = configs[role];

  return (
    <Badge variant={config.variant} size={size}>
      <span className="flex items-center gap-1">
        <span>{config.icon}</span>
        {config.label[locale]}
      </span>
    </Badge>
  );
}