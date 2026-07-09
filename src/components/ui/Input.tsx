import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';
import { Search } from 'lucide-react';

const inputBase =
  'w-full bg-background-secondary border border-white/[0.04] hover:border-white/[0.08] rounded-xl px-4 py-3 text-foreground text-sm placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all duration-300';

// ─── Text Input ──────────────────────────────────────────────────────────────
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} className={`${inputBase} ${className}`} {...props} />
  )
);
Input.displayName = 'Input';

// ─── Textarea ────────────────────────────────────────────────────────────────
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', ...props }, ref) => (
    <textarea
      ref={ref}
      className={`${inputBase} resize-none min-h-[120px] ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

// ─── Search Bar ──────────────────────────────────────────────────────────────
export interface SearchBarProps extends InputHTMLAttributes<HTMLInputElement> {}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className = '', ...props }, ref) => (
    <div className={`relative ${className}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
      <input
        ref={ref}
        className={`${inputBase} pl-11`}
        {...props}
      />
    </div>
  )
);
SearchBar.displayName = 'SearchBar';

// ─── Toggle ──────────────────────────────────────────────────────────────────
interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 ${
          checked ? 'bg-primary' : 'bg-white/10'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      {label && (
        <span className="text-sm font-medium text-foreground-muted group-hover:text-foreground transition-colors duration-300">
          {label}
        </span>
      )}
    </label>
  );
}
