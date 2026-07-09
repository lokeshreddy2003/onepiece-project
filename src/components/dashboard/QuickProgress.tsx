'use client';
import { ShieldCheck, Flame, Compass, Star } from 'lucide-react';
import { Card, Progress } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function QuickProgress({ className }: { className?: string }) {
  const { captain, missions, islands } = useStore();
  const completedMissions = missions.filter(m => m.completed).length;
  const totalMissions = missions.length;
  const missionPercentage = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;

  const unlockedIslands = islands.filter(i => i.unlocked).length;
  const journeyPercentage = Math.round((unlockedIslands / islands.length) * 100);

  return (
    <Card variant="primary" padding="lg" className={`group ${className || ''}`}>
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-xl bg-background border border-border-strong text-primary">
          <Compass className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground tracking-tight">Quick Progress</h3>
          <p className="text-foreground-muted text-[9px] tracking-widest uppercase mt-0.5">Vitals Recap</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Missions Progress */}
        <div className="bg-background-secondary/50 border border-border rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted">Daily Missions</span>
            <ShieldCheck className="w-3.5 h-3.5 text-success" />
          </div>
          <div>
            <p className="text-foreground font-bold text-sm mb-1">{completedMissions}/{totalMissions}</p>
            <Progress value={missionPercentage} variant="emerald" size="xs" />
          </div>
        </div>

        {/* Journey Progress */}
        <div className="bg-background-secondary/50 border border-border rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted">Journey Route</span>
            <Star className="w-3.5 h-3.5 text-progress" />
          </div>
          <div>
            <p className="text-foreground font-bold text-sm mb-1">{journeyPercentage}%</p>
            <Progress value={journeyPercentage} variant="cyan" size="xs" />
          </div>
        </div>
      </div>

      {/* Footer Info Row */}
      <div className="flex justify-between items-center mt-4 pt-3 border-t border-border text-[9px] font-mono tracking-widest text-foreground-muted">
        <span className="flex items-center gap-1">
          <Flame className="w-3 h-3 text-health" /> STREAK: {captain.streak} DAYS
        </span>
        <span>ISLAND: {captain.currentIsland}</span>
      </div>
    </Card>
  );
}
