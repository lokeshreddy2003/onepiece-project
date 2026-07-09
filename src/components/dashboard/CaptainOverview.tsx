import { MapPin, Flame, Star, Target, ShieldAlert } from 'lucide-react';
import { Card, Progress } from '@/components/ui';
import type { CaptainProfile } from '@/types';

interface CaptainOverviewProps {
  captain: CaptainProfile;
}

function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export default function CaptainOverview({ captain }: CaptainOverviewProps) {
  const xpPercent = Math.round((captain.totalXP / captain.nextLevelXP) * 100);

  return (
    <Card variant="hero" padding="none" className="overflow-hidden border-2 border-primary/20">
      {/* Wanted Poster Texture & Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-card-secondary via-card to-background z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,168,76,0.08),transparent_60%)] z-0" />
      
      {/* Woodcut/Aged Ornamental Corners */}
      <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-primary/30 rounded-tl" />
      <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-primary/30 rounded-tr" />
      <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-primary/30 rounded-bl" />
      <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-primary/30 rounded-br" />

      <div className="relative z-10 p-8 lg:p-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8">

          {/* Photo Frame (Wanted Poster Style) */}
          <div className="relative flex-shrink-0 mx-auto lg:mx-0">
            <div className="w-36 h-36 bg-background-secondary border-4 border-border-gold flex flex-col items-center justify-center shadow-[0_12px_40px_rgba(0,0,0,0.4)] relative">
              <span className="text-primary/70 text-5xl font-light tracking-[0.25em] pl-[0.25em]">CN</span>
              
              {/* Overlay WANTED sign in small elegant caps */}
              <div className="absolute bottom-2 left-0 right-0 text-center">
                <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-foreground-muted">
                  WANTED
                </span>
              </div>
            </div>
            {/* Streak badge */}
            <div className="absolute -bottom-2 -right-2 flex items-center gap-1 bg-card-elevated border border-border-gold px-2.5 py-1 rounded-full shadow-lg">
              <Flame className="w-3.5 h-3.5 text-primary" />
              <span className="text-primary text-[10px] font-bold">{captain.streak}</span>
            </div>
          </div>

          {/* Main Info Columns */}
          <div className="flex-1 min-w-0 w-full">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
              <div>
                <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground tracking-[0.1em] uppercase font-serif">
                  {captain.name}
                </h2>
                <p className="text-primary font-mono text-xs tracking-[0.2em] uppercase mt-1">
                  {captain.title}
                </p>
              </div>
              <div className="flex items-center gap-2 bg-primary/10 border border-border-gold px-4 py-2 rounded-xl shrink-0 self-start sm:self-center">
                <Star className="w-4 h-4 text-primary fill-primary/30" />
                <span className="text-primary text-sm font-bold tracking-widest uppercase">LVL {captain.level}</span>
              </div>
            </div>

            {/* XP progress */}
            <div className="mt-4 mb-5">
              <div className="flex justify-between text-[10px] font-semibold tracking-widest uppercase text-foreground-muted mb-2">
                <span>Experience Points</span>
                <span>{formatNumber(captain.totalXP)} / {formatNumber(captain.nextLevelXP)}</span>
              </div>
              <Progress value={xpPercent} variant="gold" size="sm" />
            </div>

            {/* Wanted Poster Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-background-secondary/40 border border-border rounded-xl p-3">
                <p className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted mb-1">Bounty Reward</p>
                <p className="text-primary text-lg font-bold font-mono tracking-wide">
                  B$ {formatNumber(captain.bounty)}
                </p>
              </div>
              <div className="bg-background-secondary/40 border border-border rounded-xl p-3">
                <p className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted mb-1">Current Island</p>
                <p className="text-foreground-secondary text-sm font-bold truncate">
                  {captain.currentIsland}
                </p>
              </div>
              <div className="bg-background-secondary/40 border border-border rounded-xl p-3">
                <p className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted mb-1">Active Streak</p>
                <p className="text-foreground-secondary text-sm font-bold">
                  {captain.streak} Day Journey
                </p>
              </div>
            </div>

            {/* Goal Alert */}
            <div className="mt-4 flex items-center gap-3 bg-primary/5 border border-border-gold/30 rounded-xl px-4 py-3">
              <Target className="w-4 h-4 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[8px] font-bold tracking-widest uppercase text-primary mb-0.5">Next Legendary Milestone</p>
                <p className="text-foreground-secondary text-xs truncate">{captain.nextGoal}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Card>
  );
}
