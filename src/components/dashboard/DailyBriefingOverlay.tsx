'use client';
import { useStore } from '@/lib/store';
import { DailyBriefingService } from '@/services/DailyBriefingService';
import { Card, Progress, Button } from '@/components/ui';
import { Compass, Ship, Flame, Swords, Calendar, Wind, BookOpen, Crown, Shield } from 'lucide-react';

export default function DailyBriefingOverlay({ onClose }: { onClose: () => void }) {
  const { player, missions, islands, goals, visions, updateCaptain } = useStore();

  const briefing = DailyBriefingService.getBriefingData(player, missions, islands, goals, visions);

  const handleContinue = () => {
    // Record today's date so the overlay doesn't prompt again today
    const today = new Date().toISOString().split('T')[0];
    updateCaptain({
      settings: {
        ...player.settings,
        lastBriefingShownDate: today,
      }
    } as any);
    onClose();
  };

  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-md overflow-y-auto">
      <div 
        className="w-full max-w-4xl bg-card border border-border-gold/30 rounded-3xl p-6 md:p-8 flex flex-col gap-6 relative shadow-[0_24px_80px_rgba(212,175,55,0.15)] my-8"
        style={{ animation: 'scaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
      >
        {/* Glowing visual backdrop */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-border pb-4 gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⛵</span>
            <div>
              <p className="text-[10px] font-black tracking-[0.3em] uppercase text-primary">Log Entry: Day {briefing.streak + 1}</p>
              <h2 className="text-xl font-extrabold text-foreground tracking-tight">Captain's Daily Briefing</h2>
            </div>
          </div>
          <div className="font-mono text-xs text-foreground-muted flex items-center gap-2 bg-background/50 border border-border px-3 py-1.5 rounded-xl">
            <Calendar className="w-4 h-4 text-primary" /> {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>

        {/* Dynamic Greeting Card */}
        <div className="bg-gradient-to-r from-background-secondary/60 to-card border border-border-strong rounded-2xl p-5 relative overflow-hidden">
          <h3 className="text-lg font-black text-foreground">Welcome back, Captain {briefing.playerName}!</h3>
          <p className="text-xs text-foreground-secondary leading-relaxed mt-1">
            "Your ship is anchored at <span className="text-primary font-bold">{briefing.currentIsland}</span> in the <span className="text-primary font-bold">{briefing.currentSaga}</span>. Prepare your crew, study the winds, and conquer today's trials!"
          </p>
          <div className="mt-4 p-3 bg-background/40 border border-border rounded-xl text-[11px] text-foreground-muted italic leading-relaxed">
            "{briefing.motivationalQuote}"
          </div>
        </div>

        {/* Grid Panels layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Left Column: Smart Stats Museum & Forecast */}
          <div className="md:col-span-5 space-y-4">
            
            {/* Grand Line Weather Card */}
            <div className="p-4 border border-border rounded-2xl bg-background/40 space-y-2">
              <span className="text-[9px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-primary" /> Grand Line Sea Weather
              </span>
              <p className="text-xs font-bold text-foreground">{briefing.weatherForecast}</p>
            </div>

            {/* Streak & Bounty */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border border-border rounded-2xl bg-background/40 flex flex-col justify-between h-24">
                <span className="text-[9px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-danger" /> Voyage Streak
                </span>
                <div>
                  <p className="text-lg font-black text-foreground">{briefing.streak} Days</p>
                  <p className="text-[9px] text-foreground-muted uppercase mt-0.5">Consecutive sails</p>
                </div>
              </div>
              <div className="p-4 border border-border rounded-2xl bg-background/40 flex flex-col justify-between h-24">
                <span className="text-[9px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1">
                  🏴‍☠️ Bounty Reward
                </span>
                <div>
                  <p className="text-lg font-black text-primary font-mono">B$ {formatNumber(briefing.bounty)}</p>
                  <p className="text-[9px] text-foreground-muted uppercase mt-0.5">Notoriety score</p>
                </div>
              </div>
            </div>

            {/* Pirate King Progress */}
            <div className="p-4 border border-border rounded-2xl bg-background/40 space-y-3.5">
              <div className="flex justify-between items-center text-[10px] font-black tracking-widest text-foreground-muted uppercase">
                <span className="flex items-center gap-1"><Crown className="w-3.5 h-3.5 text-primary" /> Pirate King Progress</span>
                <span className="text-primary font-mono">{briefing.pirateKingProgress}%</span>
              </div>
              <Progress value={briefing.pirateKingProgress} variant="gold" size="sm" />
              <p className="text-[8px] text-foreground-muted leading-relaxed uppercase">
                Saga conquered Stops: {briefing.completedIslandsCount} / {briefing.totalIslandsCount}
              </p>
            </div>

          </div>

          {/* Right Column: Smart Haki focus & recommended tasks list */}
          <div className="md:col-span-7 space-y-4">
            
            {/* Dynamic Haki focus recommendation */}
            <div className="p-4 border border-primary/10 bg-primary/5 rounded-2xl space-y-2.5">
              <span className="text-[9px] font-black tracking-widest text-primary uppercase flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" /> Daily Haki Recommendation
              </span>
              <div className="space-y-1.5">
                {briefing.recommendations.map((rec, i) => (
                  <p key={i} className="text-xs text-foreground-secondary leading-relaxed flex items-start gap-2">
                    <span className="text-primary shrink-0">•</span> <span>{rec}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Recommended Missions Index */}
            <div className="p-4 border border-border rounded-2xl bg-background/40 space-y-3.5">
              <span className="text-[9px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-primary" /> Today's Recommended Missions
              </span>

              <div className="space-y-2">
                {briefing.recommendedMissions.map(task => (
                  <div key={task.id} className="p-3 border border-border-strong rounded-xl bg-background/50 flex justify-between items-center gap-3">
                    <div>
                      <p className="text-xs font-bold text-foreground">{task.title}</p>
                      <p className="text-[9px] text-foreground-muted font-mono mt-0.5">{task.difficulty} • {task.haki} Haki</p>
                    </div>
                    <span className="inline-flex text-[8px] font-mono tracking-widest uppercase bg-primary/10 border border-primary/20 text-primary px-2.5 py-0.5 rounded-full">
                      +{task.xp} XP
                    </span>
                  </div>
                ))}

                {briefing.recommendedMissions.length === 0 && (
                  <p className="text-center text-xs text-foreground-muted py-6">
                    All missions completed today! Great job, captain.
                  </p>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Footer actions */}
        <div className="flex justify-center pt-4 border-t border-border mt-2">
          <Button 
            variant="primary" 
            size="lg" 
            className="px-10 py-3 text-sm font-bold uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center gap-2"
            onClick={handleContinue}
          >
            Continue Journey <Ship className="w-4 h-4 animate-bounce" />
          </Button>
        </div>

      </div>

      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to   { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
