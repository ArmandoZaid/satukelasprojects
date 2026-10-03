import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'orange' | 'mint' | 'pink' | 'destructive' | 'gradient';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const baseStyles = 'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-md border-2 border-black text-sm font-bold transition-[background-color,color] duration-150 cursor-pointer select-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FD5392] disabled:pointer-events-none disabled:opacity-50';

    const variants = {
      default: 'bg-[#FD5392] text-black hover:bg-black hover:text-white',
      outline: 'bg-white text-black hover:bg-[#F6BF75]',
      secondary: 'bg-[#F6BF75] text-black hover:bg-white',
      orange: 'bg-[#F86F64] text-black hover:bg-white',
      mint: 'bg-[#D77185] text-black hover:bg-white',
      pink: 'bg-[#FD5392] text-black hover:bg-white',
      destructive: 'bg-[#F86F64] text-black hover:bg-black hover:text-white',
      gradient: 'bg-[#FD5392] text-black hover:bg-black hover:text-white',
      ghost: 'border-transparent bg-transparent text-black hover:border-black hover:bg-white',
    };

    const sizes = {
      default: 'h-11 px-5 py-2.5',
      sm: 'h-11 px-4 text-xs',
      lg: 'h-13 px-7 text-base',
      icon: 'size-11 p-0',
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
