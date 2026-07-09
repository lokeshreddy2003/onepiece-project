'use client';
import { useState, useEffect } from 'react';

export default function IntroAnimation({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'compass' | 'text' | 'done'>('compass');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('text'), 600);
    const t2 = setTimeout(() => { setPhase('done'); onDone(); }, 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  if (phase === 'done') return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#02040a]"
      style={{ animation: 'introFade 2.2s ease-in-out forwards' }}
    >
      {/* Compass SVG */}
      <div
        style={{
          animation: phase === 'compass'
            ? 'scaleIn 0.5s ease-out forwards'
            : 'fadeIn 0.3s ease-out forwards',
          opacity: phase === 'compass' ? 0 : 1,
        }}
        className="mb-8"
      >
        <svg width="72" height="72" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="96" stroke="#c9a84c" strokeWidth="2" opacity="0.4" />
          <circle cx="100" cy="100" r="70" stroke="#c9a84c" strokeWidth="1" opacity="0.25" />
          <polygon points="100,10 108,95 100,80 92,95" fill="#c9a84c" />
          <polygon points="100,190 108,105 100,120 92,105" fill="#475569" />
          <polygon points="190,100 105,108 120,100 105,92" fill="#475569" />
          <polygon points="10,100 95,108 80,100 95,92" fill="#475569" />
          <circle cx="100" cy="100" r="8" fill="#c9a84c" />
          <circle cx="100" cy="100" r="14" stroke="#c9a84c" strokeWidth="1.5" opacity="0.5" />
          <text x="95" y="26" fill="#c9a84c" fontSize="14" fontFamily="serif" fontWeight="bold">N</text>
        </svg>
      </div>

      {/* Text */}
      {phase === 'text' && (
        <div
          className="text-center"
          style={{ animation: 'introTextIn 0.5s cubic-bezier(0.4,0,0.2,1) forwards' }}
        >
          <p className="text-[11px] font-bold tracking-[0.4em] uppercase text-primary/70 mb-3">
            Life RPG
          </p>
          <p className="text-foreground-muted text-sm tracking-widest">
            Continue Your Journey
          </p>
        </div>
      )}
    </div>
  );
}
