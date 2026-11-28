/**
 * Avatar Component
 */

import { cn } from '../../lib/utils';
import { getInitials } from '../../lib/utils';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
};

const statusSizes = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  role?: 'chief' | 'member';
}

export function Avatar({
  className,
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  role,
  ...props
}: AvatarProps) {
  const statusColors = {
    online: 'bg-emerald-500',
    offline: 'bg-navy-500',
    busy: 'bg-red-500',
    away: 'bg-amber-500',
  };

  const roleRingColors = {
    chief: 'ring-gold-500',
    member: 'ring-emerald-500',
  };

  const initials = name ? getInitials(name) : '؟';

  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...props}>
      <div
        className={cn(
          'overflow-hidden bg-navy-800 flex items-center justify-center font-medium text-white',
          sizes[size],
          shape === 'circle' ? 'rounded-full' : 'rounded-xl',
          role && `ring-2 ${roleRingColors[role]}`,
        )}
        aria-label={name || alt}
      >
        {src ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 border-2 border-navy-900 rounded-full',
            statusSizes[size],
            statusColors[status],
          )}
          aria-label={status}
        />
      )}
    </div>
  );
}

interface AvatarGroupProps {
  avatars: Array<{ src?: string; name?: string; alt?: string }>;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function AvatarGroup({ avatars, max = 5, size = 'md', className }: AvatarGroupProps) {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <div className={cn('flex -space-x-2', className)} aria-label={`${avatars.length} users`}>
      {visibleAvatars.map((avatar, index) => (
        <Avatar
          key={index}
          src={avatar.src}
          name={avatar.name}
          alt={avatar.alt}
          size={size}
          className="ring-2 ring-navy-900"
        />
      ))}
      {remainingCount > 0 && (
        <div
          className={cn(
            'flex items-center justify-center bg-navy-700 border-2 border-navy-900 font-medium text-navy-300',
            sizes[size],
            'rounded-full',
          )}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}