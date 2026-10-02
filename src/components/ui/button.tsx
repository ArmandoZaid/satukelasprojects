import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:pointer-events-none disabled:opacity-50 active:scale-98 cursor-pointer select-none';

    const variants = {
      default: 'bg-amber-500 text-neutral-950 font-semibold hover:bg-amber-400 shadow-md shadow-amber-500/20',
      destructive: 'bg-rose-600 text-white hover:bg-rose-500 shadow-md shadow-rose-600/20',
      outline: 'border border-neutral-700 bg-neutral-900/50 text-neutral-200 hover:bg-neutral-800 hover:text-white',
      secondary: 'bg-neutral-800 text-neutral-100 hover:bg-neutral-700 border border-neutral-700/50',
      ghost: 'text-neutral-300 hover:bg-neutral-800 hover:text-white',
      link: 'text-amber-400 underline-offset-4 hover:underline',
      gradient: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 text-neutral-950 font-bold hover:opacity-95 shadow-lg shadow-orange-500/25',
    };

    const sizes = {
      default: 'h-11 px-5 py-2.5',
      sm: 'h-9 rounded-lg px-3.5 text-xs',
      lg: 'h-13 rounded-2xl px-8 text-base font-semibold',
      icon: 'h-10 w-10 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
