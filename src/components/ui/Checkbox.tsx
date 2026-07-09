'use client';
import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  label?: string;
  className?: string;
}

export function Checkbox({ checked, onChange, label, className = '' }: CheckboxProps) {
  return (
    <button
      onClick={onChange}
      className={`flex items-center gap-4 text-left group/cb w-full ${className}`}
      type="button"
    >
      <div
        className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
          checked
            ? 'bg-primary text-primary-foreground scale-90'
            : 'bg-white/[0.04] border border-white/10 group-hover/cb:border-primary/40 text-transparent'
        }`}
      >
        <Check className="w-4 h-4 transition-all duration-300" />
      </div>
      {label && (
        <span
          className={`text-lg font-medium tracking-wide transition-all duration-500 ${
            checked ? 'text-foreground-muted line-through' : 'text-foreground/90'
          }`}
        >
          {label}
        </span>
      )}
    </button>
  );
}
