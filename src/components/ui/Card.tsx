import { HTMLAttributes, forwardRef } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'primary' | 'secondary' | 'elevated' | 'hero';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', variant = 'primary', padding = 'lg', children, ...props }, ref) => {
    
    const baseStyles = 'rounded-3xl border border-white/[0.02] transition-all duration-500 overflow-hidden';
    
    const variants = {
      primary: 'bg-card shadow-soft hover:shadow-premium',
      secondary: 'bg-card-secondary shadow-none',
      elevated: 'bg-card-elevated shadow-premium hover:-translate-y-1 group',
      hero: 'bg-card shadow-2xl relative group', // Gradient added in consumer or extended here
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
      xl: 'p-10',
    };

    return (
      <div 
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${paddings[padding]} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
