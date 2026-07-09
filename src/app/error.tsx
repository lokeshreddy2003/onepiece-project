'use client';
import { useEffect } from 'react';
import { ShieldAlert, RefreshCw, Anchor } from 'lucide-react';
import AppBackground from '@/components/background/AppBackground';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to your logs tracking pipeline
    console.error('[Runtime Error Boundary]:', error);
  }, [error]);

  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-screen relative overflow-hidden bg-background">
      <AppBackground />
      <div 
        className="w-full max-w-md bg-card border border-border-gold/30 rounded-3xl p-8 relative shadow-[0_24px_80px_rgba(212,175,55,0.06)] text-center z-10"
        style={{ animation: 'scaleIn 0.3s ease-out forwards' }}
      >
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        {/* Error Icon */}
        <div className="w-16 h-16 rounded-3xl bg-danger/10 border border-danger/20 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8 text-danger animate-bounce" />
        </div>

        {/* Titles */}
        <h2 className="text-3xl font-black text-foreground tracking-[0.1em] uppercase font-mono mb-2">
          NEW WORLD STORM!
        </h2>
        <p className="text-[10px] text-foreground-muted tracking-widest uppercase font-bold mb-6">
          Runtime Crash · Navigation Blocked
        </p>

        {/* Message */}
        <p className="text-sm text-foreground-secondary leading-relaxed mb-8">
          A violent storm has disrupted your sails. The logbook failed to load correctly. Let's try to reset and stabilize navigation.
        </p>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={() => reset()}
            className="w-full py-4 bg-primary text-background font-bold rounded-2xl flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(201,168,76,0.2)] hover:shadow-[0_4px_24px_rgba(201,168,76,0.45)] hover:bg-primary-hover active:scale-[0.98] transition-all select-none cursor-pointer text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Stabilize Sails (Try Again)
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full py-3.5 bg-background-secondary border border-border-strong text-foreground font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-card active:scale-[0.98] transition-all select-none cursor-pointer text-xs uppercase tracking-wider"
          >
            <Anchor className="w-3.5 h-3.5 text-primary" />
            Return to Port
          </button>
        </div>
      </div>
    </div>
  );
}
