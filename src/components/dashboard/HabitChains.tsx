'use client';
import { useStore } from '@/lib/store';
import { HabitEngine, STREAK_TIERS } from '@/services/HabitEngine';
import { Card } from '@/components/ui';
import { Shield, Flame, TrendingUp, Zap } from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function DayCircle({
  filled,
  isToday,
  title,
}: {
  filled: boolean;
  isToday: boolean;
  title?: string;
}) {
  return (
    <div
      title={title}
      className={`w-5 h-5 rounded-full border transition-all duration-300 flex items-center justify-center
        ${filled
          ? 'bg-primary border-primary shadow-[0_0_6px_rgba(212,175,55,0.5)]'
          : 'bg-background border-border-strong'
        }
        ${isToday ? 'ring-2 ring-primary/60 ring-offset-1 ring-offset-background' : ''}
      `}
    />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function HabitChains() {
  const { habits, missions, player } = useStore();

  if (habits.length === 0) return null;

  const today = HabitEngine.todayISO();
  const willScore = HabitEngine.calculateWillScore(habits, player.streak || 0);
  const maxChain = Math.max(...habits.map(h => h.chainLength), 1);
  const activeTier = HabitEngine.getStreakTier(player.streak || 0);

  // Build last-7-days marker array (oldest → today)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const shieldHolders = habits.filter(h => h.shieldActive).length;

  return (
    <Card variant="primary" padding="lg" id="habit-chains">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Flame className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-[9px] font-black tracking-[0.3em] uppercase text-primary">Phase 10</p>
            <h3 className="text-sm font-bold text-foreground tracking-tight">Habit Chains & Streak Mastery</h3>
          </div>
        </div>

        {/* Streak Tier Badge */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black tracking-widest uppercase"
          style={{
            color: activeTier.color,
            borderColor: `${activeTier.color}40`,
            backgroundColor: `${activeTier.color}12`,
          }}
        >
          <Zap className="w-3.5 h-3.5" />
          ×{activeTier.multiplier} — {activeTier.title}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Will of D. Score + shields */}
        <div className="lg:w-52 shrink-0 space-y-4">

          {/* Will of D. Score */}
          <div className="p-4 border border-border rounded-2xl bg-background/40 space-y-3">
            <p className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">
              Will of D. Score
            </p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-foreground font-mono leading-none">{willScore}</span>
              <span className="text-lg text-foreground-muted font-mono mb-0.5">/100</span>
            </div>
            {/* Score bar */}
            <div className="w-full h-2 rounded-full bg-background-secondary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${willScore}%`,
                  background: willScore >= 80
                    ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                    : willScore >= 50
                    ? 'linear-gradient(90deg, #38bdf8, #818cf8)'
                    : 'linear-gradient(90deg, #6b7280, #9ca3af)',
                }}
              />
            </div>
            <p className="text-[8px] text-foreground-muted leading-relaxed">
              {willScore >= 80 ? '🔥 Legendary iron will. Nothing can stop you.' :
               willScore >= 60 ? '⚡ Strong discipline. Keep forging your path.' :
               willScore >= 40 ? '🌊 Building momentum. Stay consistent.' :
               '⚓ Just setting sail. First habits are forming.'}
            </p>
          </div>

          {/* Streak tier progress */}
          <div className="p-4 border border-border rounded-2xl bg-background/40 space-y-3">
            <p className="text-[9px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Streak Tiers
            </p>
            <div className="space-y-1.5">
              {STREAK_TIERS.map(tier => {
                const active = activeTier.minDays === tier.minDays;
                return (
                  <div
                    key={tier.minDays}
                    className={`flex items-center justify-between text-[9px] px-2.5 py-1.5 rounded-lg transition-all ${
                      active ? 'border font-bold' : 'opacity-40'
                    }`}
                    style={active ? {
                      color: tier.color,
                      borderColor: `${tier.color}40`,
                      backgroundColor: `${tier.color}12`,
                    } : {}}
                  >
                    <span>{tier.title}</span>
                    <span className="font-mono">×{tier.multiplier}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Streak Shield status */}
          {shieldHolders > 0 && (
            <div className="p-3 border border-progress/20 bg-progress/5 rounded-2xl flex items-center gap-2">
              <Shield className="w-4 h-4 text-progress shrink-0" />
              <p className="text-[9px] text-progress font-bold leading-tight">
                {shieldHolders} Streak Shield{shieldHolders > 1 ? 's' : ''} active — one missed day forgiven
              </p>
            </div>
          )}
        </div>

        {/* Right: Habit Chains list */}
        <div className="flex-1 space-y-3 min-w-0">
          <p className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">
            Daily Habit Chains ({habits.length})
          </p>

          {habits.map(habit => {
            const completedToday = habit.lastCompletedDate === today;
            const tier = HabitEngine.getStreakTier(habit.chainLength);
            const chainFill = Math.min((habit.chainLength / Math.max(habit.personalBest, 7)) * 100, 100);
            const linkedMission = missions.find(m => m.id === habit.missionId);

            return (
              <div
                key={habit.id}
                className={`p-4 border rounded-2xl bg-background/30 transition-all duration-300 ${
                  completedToday
                    ? 'border-primary/30 shadow-[0_0_12px_rgba(212,175,55,0.08)]'
                    : 'border-border-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  {/* Title & meta */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-bold text-foreground truncate">{habit.missionTitle}</p>
                      {completedToday && (
                        <span className="inline-flex text-[8px] font-mono uppercase tracking-widest bg-success/10 border border-success/20 text-success px-2 py-0.5 rounded-full">
                          ✓ Today
                        </span>
                      )}
                      {habit.shieldActive && (
                        <span className="inline-flex items-center gap-0.5 text-[8px] font-mono uppercase tracking-widest bg-progress/10 border border-progress/20 text-progress px-2 py-0.5 rounded-full">
                          <Shield className="w-2.5 h-2.5" /> Shield
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-foreground-muted mt-0.5 font-mono">
                      {linkedMission?.haki} Haki · {linkedMission?.category}
                    </p>
                  </div>

                  {/* Chain count & tier badge */}
                  <div className="text-right shrink-0">
                    <p
                      className="text-xl font-black leading-none font-mono"
                      style={{ color: tier.color }}
                    >
                      {habit.chainLength}
                    </p>
                    <p className="text-[8px] text-foreground-muted uppercase tracking-widest">day chain</p>
                  </div>
                </div>

                {/* 7-day history dots */}
                <div className="flex items-center gap-1.5 mb-3">
                  {last7Days.map((dayISO, i) => {
                    const dayNum = 6 - i;
                    // Estimate whether the habit was active on this day based on chain data
                    // (We use approximation: if completed today and chain >= days back)
                    const daysFilled = completedToday
                      ? habit.chainLength >= (dayNum + 1)
                        ? true
                        : dayNum === 0 // today
                      : habit.chainLength > dayNum;

                    return (
                      <DayCircle
                        key={dayISO}
                        filled={daysFilled}
                        isToday={dayISO === today}
                        title={dayISO}
                      />
                    );
                  })}
                  <span className="text-[8px] text-foreground-muted ml-1 font-mono">last 7 days</span>
                </div>

                {/* Chain progress bar vs personal best */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] text-foreground-muted font-mono">
                    <span>Chain progress</span>
                    <span>PB: {habit.personalBest} days</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-background-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${chainFill}%`,
                        backgroundColor: tier.color,
                        boxShadow: `0 0 6px ${tier.color}60`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {habits.length === 0 && (
            <div className="text-center py-10">
              <p className="text-foreground-muted text-sm">No daily habits found.</p>
              <p className="text-foreground-muted text-xs mt-1">Add Daily missions to start building chains.</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
