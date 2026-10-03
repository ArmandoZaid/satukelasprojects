import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'amber' | 'rose' | 'emerald' | 'blue';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-black text-white',
    secondary: 'bg-[#8766AC] text-white',
    outline: 'bg-white text-black',
    amber: 'bg-[#F6BF75] text-black',
    rose: 'bg-[#FD5392] text-black',
    emerald: 'bg-[#D77185] text-black',
    blue: 'bg-[#4150B1] text-white',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-sm border-2 border-black px-2.5 py-1 text-xs font-bold leading-none tracking-tight',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
