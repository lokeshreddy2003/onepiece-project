'use client';
import { Star, Zap, Coins, MapPin, Flame, Compass, Target, Eye, Shield, Crown } from 'lucide-react';
import { Card, Progress } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { HakiType } from '@/types';

function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* ─── Haki Titles Helpers ────────────────────────────────────────────────── */
function getHakiTitle(name: HakiType, level: number): string {
  if (name === 'Observation') {
    if (level <= 10) return 'Awakened';
    if (level <= 25) return 'Scout';
    if (level <= 50) return 'Seer';
    if (level <= 75) return 'Master Observer';
    return 'Future Sight';
  }
  if (name === 'Armament') {
    if (level <= 10) return 'Iron Skin';
    if (level <= 25) return 'Steel Fist';
    if (level <= 50) return 'Battle Hardened';
    if (level <= 75) return 'Black Blade';
    return 'Master of Armament';
  }
  if (name === 'Conqueror') {
    if (level <= 10) return 'Awakened Will';
    if (level <= 25) return 'Dominating Presence';
    if (level <= 50) return "King's Spirit";
    if (level <= 75) return 'Supreme King';
    return "Emperor's Will";
  }
  return 'Initiate';
}

/* ─── Crew Rank Helper ───────────────────────────────────────────────────── */
function getCrewRank(level: number): string {
  if (level <= 10) return 'Cabin Boy';
  if (level <= 20) return 'Pirate';
  if (level <= 35) return 'Super Rookie';
  if (level <= 50) return 'Captain';
  if (level <= 70) return 'Worst Generation';
  if (level <= 85) return 'Yonko Commander';
  if (level <= 99) return 'Emperor of the Sea';
  return 'Pirate King Candidate';
}

const HAKI_ICONS = {
  Observation: { icon: Eye, color: 'text-progress', bg: 'bg-progress/5 border-progress/10' },
  Armament: { icon: Shield, color: 'text-primary', bg: 'bg-primary/5 border-primary/10' },
  Conqueror: { icon: Crown, color: 'text-level', bg: 'bg-level/5 border-level/10' },
};

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function CaptainStats() {
  const { captain, islands, haki } = useStore();

  const unlockedIslands = islands.filter(i => i.unlocked).length;
  const journeyPercentage = islands.length > 0 ? Math.round((unlockedIslands / islands.length) * 100) : 0;
  const xpPercent = captain.nextLevelXP > 0 ? Math.round((captain.totalXP / captain.nextLevelXP) * 100) : 0;

  const statItems = [
    {
      label: 'Current Level',
      value: `Level ${captain.level}`,
      icon: Star,
      iconColor: 'text-primary',
      bgColor: 'bg-primary/5 border-primary/20',
    },
    {
      label: 'Overall XP',
      value: `${formatNumber(captain.cumulativeXP)} XP`,
      icon: Zap,
      iconColor: 'text-progress',
      bgColor: 'bg-progress/5 border-progress/20',
    },
    {
      label: 'Current Bounty',
      value: `B$ ${formatNumber(captain.bounty)}`,
      icon: Coins,
      iconColor: 'text-primary',
      bgColor: 'bg-primary/5 border-primary/20',
    },
    {
      label: 'Current Island',
      value: captain.currentIsland,
      icon: MapPin,
      iconColor: 'text-progress',
      bgColor: 'bg-progress/5 border-progress/20',
    },
    {
      label: 'Current Streak',
      value: `${captain.streak} Days`,
      icon: Flame,
      iconColor: 'text-health',
      bgColor: 'bg-health/5 border-health/20',
    },
    {
      label: 'Journey Progress',
      value: `${journeyPercentage}% Passed`,
      icon: Compass,
      iconColor: 'text-success',
      bgColor: 'bg-success/5 border-success/20',
    },
  ];

  return (
    <Card 
      variant="primary" 
      padding="lg" 
      className="flex flex-col justify-between h-full hover:-translate-y-1 hover:shadow-premium transition-all duration-500 border border-white/[0.02]"
    >
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">Captain Statistics</h2>
            <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Grand Line Ledger</p>
          </div>
          <span className="text-xs font-mono font-bold text-primary/80 uppercase tracking-widest">
            {captain.title}
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {statItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx} 
                className={`p-3.5 rounded-2xl border flex flex-col justify-between hover:bg-white/[0.02] transition-colors duration-300 ${item.bgColor}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted truncate">
                    {item.label}
                  </span>
                  <Icon className={`w-3.5 h-3.5 ${item.iconColor} shrink-0`} />
                </div>
                <p className="text-foreground font-black text-sm tracking-wide truncate">{item.value}</p>
              </div>
            );
          })}
        </div>

        {/* Subtle separator */}
        <div className="border-t border-border" />

        {/* Haki Titles Section */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold tracking-widest uppercase text-foreground-muted">Haki Titles</p>
          <div className="grid grid-cols-3 gap-3">
            {haki.map(skill => {
              const cfg = HAKI_ICONS[skill.name];
              const Icon = cfg.icon;
              const title = getHakiTitle(skill.name, skill.level);

              return (
                <div 
                  key={skill.name} 
                  className={`p-3 rounded-2xl border ${cfg.bg} flex flex-col items-center justify-center text-center hover:bg-white/[0.01] transition-all`}
                >
                  <Icon className={`w-4 h-4 ${cfg.color} mb-1`} />
                  <span className="text-[9px] font-bold text-foreground-muted">LVL {skill.level}</span>
                  <span className="text-[10px] font-black text-foreground mt-1 truncate max-w-full" title={title}>
                    {title}
                  </span>
                  <span className="text-[8px] font-bold text-foreground-muted/50 uppercase tracking-widest mt-0.5">
                    {skill.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Crew Rank Badge */}
        <div className="flex items-center justify-between bg-primary/5 border border-border-gold/20 rounded-2xl px-4 py-3.5 hover:bg-primary/10 transition-colors duration-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
            <span className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted">Crew Rank</span>
          </div>
          <span className="text-xs font-black text-primary uppercase tracking-widest">
            {getCrewRank(captain.level)}
          </span>
        </div>

        {/* Next Goal Milestone */}
        <div className="flex items-center gap-3 bg-background-secondary/40 border border-border rounded-2xl px-4 py-3.5 hover:border-border-strong transition-colors duration-300">
          <Target className="w-4 h-4 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[8px] font-bold tracking-widest uppercase text-foreground-muted mb-0.5">Next Legendary Milestone</p>
            <p className="text-foreground-secondary text-xs font-medium truncate">{captain.nextGoal}</p>
          </div>
        </div>

      </div>

      {/* Bottom XP Bar */}
      <div className="mt-6 pt-5 border-t border-border space-y-2">
        <div className="flex justify-between items-center text-[10px] font-bold tracking-widest uppercase text-foreground-muted">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-primary" /> Level Progress
          </span>
          <span className="font-mono">
            {formatNumber(captain.totalXP)} / {formatNumber(captain.nextLevelXP)} XP
          </span>
        </div>
        <Progress value={xpPercent} variant="gold" size="md" />
      </div>
    </Card>
  );
}
