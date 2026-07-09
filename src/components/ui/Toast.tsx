'use client';
import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export default function Toast() {
  const { toast, dismissToast } = useStore();

  useEffect(() => {
    if (!toast?.visible) return;
    const t = setTimeout(dismissToast, 4000);
    return () => clearTimeout(t);
  }, [toast?.visible, dismissToast]);

  if (!toast?.visible) return null;

  return (
    <div
      className="fixed bottom-24 md:bottom-8 right-6 z-[100] max-w-xs w-full"
      style={{ animation: 'fadeInUp 0.4s cubic-bezier(0.4,0,0.2,1) forwards' }}
    >
      <div className="relative overflow-hidden rounded-2xl border border-border-gold bg-card-elevated shadow-[0_16px_48px_rgba(0,0,0,0.6)] backdrop-blur-md">
        {/* Gold shimmer line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />

        <div className="px-5 py-4 flex items-start gap-4">
          <span className="text-2xl leading-none mt-0.5 shrink-0">🏝</span>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary mb-1">
              {toast.title.replace('🏝 ', '')}
            </p>
            <p className="text-foreground font-bold text-sm tracking-wide truncate">
              {toast.message}
            </p>
            <p className="text-foreground-muted text-[10px] mt-1 font-mono tracking-widest">
              New destination unlocked
            </p>
          </div>
          <button
            onClick={dismissToast}
            className="text-foreground-muted hover:text-foreground transition-colors shrink-0 mt-0.5 text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Auto-dismiss progress bar */}
        <div className="h-[2px] bg-border-strong overflow-hidden">
          <div
            className="h-full bg-primary"
            style={{ animation: 'shrink 4s linear forwards', transformOrigin: 'left' }}
          />
        </div>
      </div>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </div>
  );
}
