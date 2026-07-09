'use client';
import Link from 'next/link';
import { Compass, ShieldAlert, Anchor } from 'lucide-react';
import AppBackground from '@/components/background/AppBackground';

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-screen relative overflow-hidden bg-background">
      <AppBackground />
      <div 
        className="w-full max-w-md bg-card border border-border-gold/30 rounded-3xl p-8 relative shadow-[0_24px_80px_rgba(212,175,55,0.06)] text-center z-10"
        style={{ animation: 'scaleIn 0.3s ease-out forwards' }}
      >
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        {/* Warning Icon */}
        <div className="w-16 h-16 rounded-3xl bg-danger/10 border border-danger/20 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8 text-danger animate-pulse" />
        </div>

        {/* Titles */}
        <h2 className="text-3xl font-black text-foreground tracking-[0.1em] uppercase font-mono mb-2">
          SHIPWRECKED!
        </h2>
        <p className="text-[10px] text-foreground-muted tracking-widest uppercase font-bold mb-6">
          404 · Lost in the Grand Line
        </p>

        {/* Message */}
        <p className="text-sm text-foreground-secondary leading-relaxed mb-8">
          The currents of the New World have dragged your ship off course. This coordinate does not exist on our log pose charts.
        </p>

        {/* Return Button */}
        <Link href="/" passHref legacyBehavior>
          <a className="w-full py-4 bg-primary text-background font-bold rounded-2xl flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(201,168,76,0.2)] hover:shadow-[0_4px_24px_rgba(201,168,76,0.45)] hover:bg-primary-hover active:scale-[0.98] transition-all select-none cursor-pointer text-sm">
            <Anchor className="w-4 h-4" />
            Return to Captain's Cabin
          </a>
        </Link>

        {/* Compass Pose Deco */}
        <div className="mt-8 flex items-center justify-center gap-2 opacity-15">
          <Compass className="w-5 h-5 text-primary animate-spin" style={{ animationDuration: '20s' }} />
          <span className="text-[9px] font-bold tracking-widest uppercase font-mono">Log Pose Lock Missing</span>
        </div>
      </div>
    </div>
  );
}
