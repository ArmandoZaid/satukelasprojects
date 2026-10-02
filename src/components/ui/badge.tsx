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
    secondary: 'bg-[#DDD6FE] text-black',
    outline: 'bg-white text-black',
    amber: 'bg-[#FACC15] text-black',
    rose: 'bg-[#F472B6] text-black',
    emerald: 'bg-[#86EFAC] text-black',
    blue: 'bg-[#93C5FD] text-black',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border-2 border-black px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.08em] shadow-[2px_2px_0_#000]',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
