'use client';
import { Lock, Unlock, Calendar, ShieldAlert, Award } from 'lucide-react';
import { Card } from '@/components/ui';

export interface CollectibleData {
  id: string;
  name: string;
  subtitle?: string;
  description: string;
  unlockCondition: string;
  locked: boolean;
  obtainedDate?: string;
  rarity?: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  category?: string;
  type?: 'fruit' | 'weapon' | 'achievement' | 'title';
  lore?: string;
  animeOwner?: string;
  image?: string;
}

interface CollectibleCardProps {
  item: CollectibleData;
  onClick?: () => void;
}

// Global Rarity Colors
export const rarityColors: Record<string, { text: string; border: string; bg: string; glow: string }> = {
  Common: {
    text: 'text-foreground-muted',
    border: 'border-border-strong',
    bg: 'bg-background-secondary/50',
    glow: 'hover:shadow-[0_0_15px_rgba(255,255,255,0.02)]'
  },
  Rare: {
    text: 'text-progress',
    border: 'border-progress/25',
    bg: 'bg-progress/5',
    glow: 'hover:shadow-[0_0_20px_rgba(56,189,248,0.1)] hover:border-progress/50'
  },
  Epic: {
    text: 'text-level',
    border: 'border-level/25',
    bg: 'bg-level/5',
    glow: 'hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:border-level/50'
  },
  Legendary: {
    text: 'text-primary',
    border: 'border-primary/25',
    bg: 'bg-primary/5',
    glow: 'hover:shadow-[0_0_25px_rgba(212,175,55,0.15)] hover:border-primary/50'
  },
  Mythic: {
    text: 'text-danger',
    border: 'border-danger/25',
    bg: 'bg-danger/5',
    glow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.2)] hover:border-danger/50'
  }
};

export default function CollectibleCard({ item, onClick }: CollectibleCardProps) {
  const rarity = item.rarity || 'Common';
  const styling = rarityColors[rarity] || rarityColors.Common;

  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col justify-between p-5 rounded-2xl border cursor-pointer transition-all duration-500 hover:-translate-y-1 bg-background-secondary border-border ${styling.glow} group overflow-hidden ${
        item.locked ? 'opacity-65 hover:opacity-95' : ''
      }`}
    >
      {/* Dynamic Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br from-transparent to-background/5 opacity-5 z-0 pointer-events-none`} />

      {/* Lock Overlay for locked collectibles */}
      {item.locked && (
        <div className="absolute inset-0 bg-background/5 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none transition-all">
          <div className="p-3.5 rounded-full bg-background/95 border border-border-strong text-foreground-muted shadow-[0_8px_24px_rgba(0,0,0,0.5)] scale-100 group-hover:scale-105 transition-transform duration-300">
            <Lock className="w-5 h-5 text-primary" />
          </div>
        </div>
      )}

      {/* Card Contents */}
      <div className="relative z-10 flex flex-col h-full justify-between pointer-events-none">
        {/* Card Header Info */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <span className={`text-[8px] font-bold tracking-[0.2em] uppercase px-2.5 py-0.5 rounded-full border ${styling.text} ${styling.border} ${styling.bg}`}>
              {rarity} {item.category || item.subtitle || 'Reward'}
            </span>
            {item.subtitle && (
              <p className="text-[10px] text-foreground-muted mt-2.5 font-mono truncate">
                {item.subtitle}
              </p>
            )}
          </div>
          
          {/* Locked status small badge */}
          <div className={`p-1.5 rounded-lg bg-background border border-border-strong ${item.locked ? 'text-foreground-muted' : 'text-success'} shrink-0`}>
            {item.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          </div>
        </div>

        {/* Visual Gradient Box Placeholder */}
        <div className={`w-full h-24 rounded-xl bg-gradient-to-br ${item.type === 'fruit' ? 'from-purple-950/20 to-background/40' : item.type === 'weapon' ? 'from-amber-950/20 to-background/40' : 'from-primary/5 to-background/40'} border border-border-strong flex items-center justify-center mb-4 transition-all duration-500`}>
          {!item.locked ? (
            <span className="text-[9px] font-bold tracking-widest text-primary uppercase animate-pulse">
              Obtained
            </span>
          ) : (
            <Award className="w-6 h-6 text-foreground-muted/20" />
          )}
        </div>

        {/* Card Metadata info */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-sm tracking-wide text-foreground mb-1.5 truncate">
              {item.name}
            </h4>
            <p className="text-foreground-muted text-xs leading-relaxed mb-4 line-clamp-2">
              {item.description}
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-border">
            {/* Unlock requirement */}
            <div className="flex items-start gap-1.5 text-[9px] text-foreground-muted leading-snug">
              <ShieldAlert className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground-secondary uppercase tracking-wider mr-1">Condition:</strong>
                {item.unlockCondition}
              </span>
            </div>

            {/* Date Obtained (if unlocked) */}
            {!item.locked && (
              <div className="flex items-center gap-1.5 text-[9px] text-success leading-snug">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>
                  <strong className="text-success uppercase tracking-wider mr-1">Obtained:</strong>
                  {item.obtainedDate || 'Just Unlocked'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
