'use client';
import { useStore } from '@/lib/store';
import { Card, Progress, Button } from '@/components/ui';
import { Target, Trophy, Swords, Zap, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import type { Goal, Milestone, Mission } from '@/types';

export default function ActiveGoalsDashboard() {
  const { goals, missions, toggleMission } = useStore();

  const activeGoals = (goals || []).filter(g => g.status === 'Active');

  return (
    <Card variant="primary" padding="lg">
      <div className="flex items-center justify-between border-b border-border pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <Target className="w-5 h-5 text-primary" />
          <div>
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Active Sagas & Goals</h3>
            <p className="text-[10px] text-foreground-muted uppercase tracking-widest mt-0.5">High level long term crew achievements</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeGoals.map(goal => {
          const currentMilestone = goal.milestones.find(m => m.id === goal.currentMilestoneId) || goal.milestones[0];
          const bossMilestone = goal.milestones.find(m => m.isBossBattle && m.status === 'Pending');
          
          // Get linked tasks for current milestone
          const milestoneTasks = currentMilestone
            ? missions.filter(m => String(m.milestoneId) === String(currentMilestone.id))
            : [];
          const nextTask = milestoneTasks.find(t => !t.completed);

          return (
            <div 
              key={goal.id} 
              className="p-5 border border-border-strong rounded-2xl bg-background/50 flex flex-col justify-between gap-4 relative group overflow-hidden"
            >
              <div 
                className="absolute top-0 left-0 w-[4px] h-full"
                style={{ backgroundColor: goal.color }}
              />

              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl" style={{ textShadow: `0 0 12px ${goal.color}33` }}>{goal.icon}</span>
                    <div>
                      <h4 className="text-xs font-black text-foreground uppercase tracking-wider leading-snug">{goal.name}</h4>
                      <p className="text-[10px] text-primary uppercase font-mono tracking-widest mt-0.5">{goal.category} & {goal.relatedHaki} Haki</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-black text-foreground bg-background border border-border-strong px-2.5 py-1 rounded-lg">
                    {goal.progressPercent}%
                  </span>
                </div>

                <p className="text-[11px] text-foreground-muted leading-relaxed">
                  {goal.description}
                </p>

                {/* Progress bar */}
                <div className="space-y-1">
                  <Progress value={goal.progressPercent} variant="gold" size="xs" />
                </div>

                {/* Current Milestone Detail */}
                {currentMilestone && (
                  <div className="p-3 border border-border rounded-xl bg-background-secondary/40 space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-black tracking-widest text-foreground-muted uppercase">
                      <span>Current Milestone</span>
                      <span className={currentMilestone.isBossBattle ? 'text-danger flex items-center gap-0.5' : 'text-primary'}>
                        {currentMilestone.isBossBattle ? <><Swords className="w-3 h-3" /> Boss Battle</> : 'Pending'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-foreground">{currentMilestone.name}</p>
                      <p className="text-[10px] text-foreground-muted mt-0.5 leading-relaxed">{currentMilestone.description}</p>
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono text-foreground-muted border-t border-white/[0.02] pt-1.5">
                      <span>Tasks completion</span>
                      <span>{currentMilestone.completionRate}%</span>
                    </div>
                  </div>
                )}

                {/* Boss battle alert if different than current */}
                {bossMilestone && bossMilestone.id !== currentMilestone?.id && (
                  <div className="flex items-center gap-2 text-[10px] text-danger font-bold uppercase tracking-wider bg-danger/5 border border-danger/10 p-2.5 rounded-xl">
                    <Swords className="w-3.5 h-3.5 shrink-0" />
                    <span>Upcoming Boss Battle: {bossMilestone.name}</span>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="border-t border-white/[0.03] pt-3.5">
                {nextTask ? (
                  <div className="flex items-center justify-between gap-3 bg-background-secondary/50 border border-border rounded-xl p-2.5">
                    <div className="min-w-0">
                      <p className="text-[9px] font-black tracking-wider text-foreground-muted uppercase">Quick next task action</p>
                      <p className="text-[11px] font-bold text-foreground truncate mt-0.5">{nextTask.title}</p>
                    </div>
                    <Button 
                      variant="primary" 
                      size="sm" 
                      className="text-[10px] font-extrabold py-1 px-3 flex items-center gap-1 shadow-md uppercase tracking-wider shrink-0"
                      onClick={() => toggleMission(nextTask.id)}
                    >
                      Complete <ChevronRight className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider text-center py-2 bg-background-secondary/30 border border-dashed border-border rounded-xl flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" /> All current milestone tasks completed!
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {activeGoals.length === 0 && (
          <div className="col-span-2 text-center py-12 text-foreground-muted text-xs flex flex-col items-center justify-center gap-2">
            <HelpCircle className="w-8 h-8 opacity-20" />
            <span>No active goals defined. Build one in the Captain's Command Room.</span>
          </div>
        )}
      </div>
    </Card>
  );
}
