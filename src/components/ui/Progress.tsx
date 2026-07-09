interface ProgressProps {
  value: number; // 0-100
  variant?: 'gold' | 'emerald' | 'cyan' | 'coral' | 'purple' | 'muted';
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export function Progress({ value, variant = 'gold', size = 'sm', showLabel = false, className = '' }: ProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  const track = {
    xs: 'h-1',
    sm: 'h-1.5',
    md: 'h-2.5',
  };

  const fill = {
    gold: 'bg-primary/80',
    emerald: 'bg-success/80',
    cyan: 'bg-progress/80',
    coral: 'bg-health/70',
    purple: 'bg-level/80',
    muted: 'bg-foreground-muted/60',
  };

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs tracking-widest font-semibold uppercase text-foreground-muted">
          <span>Progress</span>
          <span>{clampedValue}%</span>
        </div>
      )}
      <div className={`w-full bg-background rounded-full overflow-hidden ${track[size]}`}>
        <div
          className={`h-full rounded-full relative overflow-hidden ${fill[variant]}`}
          style={{ width: `${clampedValue}%`, transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
        >
          {/* Shimmer */}
          <div className="absolute inset-0 bg-white/10 -skew-x-12 translate-x-[-100%] animate-[shimmer_3s_infinite]" />
        </div>
      </div>
    </div>
  );
}
