'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, Button, Progress } from '@/components/ui';
import { VisionService } from '@/services/VisionService';
import { Eye, ChevronDown, ChevronUp, Archive } from 'lucide-react';
import type { LifeVision } from '@/types';

// ─── Category Meta ────────────────────────────────────────────────────────────
const CATEGORY_DESC: Record<string, string> = {
  Health:        'Physical strength & wellbeing',
  Career:        'Professional growth & mastery',
  Learning:      'Knowledge & skills expansion',
  Business:      'Ventures & entrepreneurship',
  Finance:       'Wealth building & freedom',
  Relationships: 'Bonds & meaningful connections',
  Creativity:    'Art, expression & innovation',
  Travel:        'Adventure & exploration',
  Custom:        'Your own unique path',
};

// ─── Single Vision Card ───────────────────────────────────────────────────────
function VisionCard({ vision, goals, rank }: { vision: LifeVision; goals: ReturnType<typeof useStore>['goals']; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const linkedGoals = goals.filter(g => vision.goalIds.includes(g.id));
  const activeGoals = linkedGoals.filter(g => g.status === 'Active');

  return (
    <div
      className="border rounded-2xl overflow-hidden transition-all duration-300"
      style={{ borderColor: `${vision.color}30` }}
    >
      {/* Header row */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer"
        style={{ backgroundColor: `${vision.color}08` }}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Priority badge */}
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
          style={{ backgroundColor: `${vision.color}20`, color: vision.color }}
        >
          {rank}
        </div>

        {/* Icon + name */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-2xl leading-none">{vision.icon}</span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{vision.name}</p>
            <p className="text-[9px] text-foreground-muted font-mono uppercase tracking-widest mt-0.5">
              {vision.category} · {activeGoals.length} active goal{activeGoals.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Progress + expand toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-sm font-black font-mono" style={{ color: vision.color }}>
              {vision.progressPercent}%
            </p>
            <p className="text-[8px] text-foreground-muted uppercase">progress</p>
          </div>
          {expanded
            ? <ChevronUp className="w-4 h-4 text-foreground-muted" />
            : <ChevronDown className="w-4 h-4 text-foreground-muted" />
          }
        </div>
      </div>

      {/* Progress bar — always visible */}
      <div className="px-4 pb-1">
        <div className="w-full h-1 rounded-full bg-background-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${vision.progressPercent}%`, backgroundColor: vision.color }}
          />
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-4 pb-4 pt-3 space-y-3 border-t border-border mt-2">
          <p className="text-xs text-foreground-secondary leading-relaxed">{vision.description}</p>

          {linkedGoals.length > 0 ? (
            <div className="space-y-2">
              <p className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">
                Linked Goals ({linkedGoals.length})
              </p>
              {linkedGoals.map(goal => (
                <div key={goal.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-background/50 border border-border-strong">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base leading-none">{goal.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{goal.name}</p>
                      <p className="text-[8px] text-foreground-muted font-mono uppercase">{goal.status}</p>
                    </div>
                  </div>
                  <span
                    className="text-xs font-black font-mono shrink-0"
                    style={{ color: goal.progressPercent >= 75 ? '#4ade80' : goal.progressPercent >= 40 ? '#f59e0b' : '#a0a0b0' }}
                  >
                    {goal.progressPercent}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-foreground-muted italic">
              No goals linked yet. Assign goals in the Captain's Command Room → Vision Manager.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ─── VisionDashboard ──────────────────────────────────────────────────────────
export default function VisionDashboard() {
  const { visions, goals, updateVisions } = useStore();
  const [showArchived, setShowArchived] = useState(false);

  // Recalculate progress from live goal data
  const recalculated = VisionService.recalculateProgress(visions, goals);
  const sorted = VisionService.sorted(recalculated);
  const activeVisions = sorted.filter(v => v.status === 'Active');
  const archivedVisions = sorted.filter(v => v.status === 'Archived');

  if (activeVisions.length === 0 && archivedVisions.length === 0) return null;

  // Overall Life Vision score
  const overallProgress = activeVisions.length > 0
    ? Math.round(activeVisions.reduce((s, v) => s + v.progressPercent, 0) / activeVisions.length)
    : 0;

  const handleArchive = (id: string) => {
    updateVisions(VisionService.archive(visions, id));
  };

  return (
    <Card variant="primary" padding="lg" id="vision-dashboard">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Eye className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-[9px] font-black tracking-[0.3em] uppercase text-primary">Phase 11</p>
            <h3 className="text-sm font-bold text-foreground tracking-tight">Life Vision Engine</h3>
          </div>
        </div>

        {/* Overall score */}
        <div className="text-right">
          <p className="text-2xl font-black font-mono text-foreground leading-none">{overallProgress}%</p>
          <p className="text-[8px] text-foreground-muted uppercase tracking-widest mt-0.5">Overall Vision</p>
        </div>
      </div>

      {/* Overall bar */}
      <div className="mb-6">
        <div className="w-full h-2 rounded-full bg-background-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${overallProgress}%`,
              background: 'linear-gradient(90deg, #d4af37, #f0d060)',
              boxShadow: overallProgress > 0 ? '0 0 8px rgba(212,175,55,0.4)' : 'none',
            }}
          />
        </div>
        <p className="text-[9px] text-foreground-muted mt-1.5">
          {activeVisions.length} active vision{activeVisions.length !== 1 ? 's' : ''} tracked
        </p>
      </div>

      {/* Vision Cards */}
      <div className="space-y-3">
        {activeVisions.map((vision, i) => (
          <VisionCard key={vision.id} vision={vision} goals={goals} rank={i + 1} />
        ))}
      </div>

      {/* Archived toggle */}
      {archivedVisions.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <button
            onClick={() => setShowArchived(s => !s)}
            className="flex items-center gap-2 text-[10px] text-foreground-muted hover:text-foreground transition-colors uppercase tracking-widest font-bold"
          >
            <Archive className="w-3.5 h-3.5" />
            {showArchived ? 'Hide' : 'Show'} {archivedVisions.length} Archived Vision{archivedVisions.length !== 1 ? 's' : ''}
          </button>
          {showArchived && (
            <div className="mt-3 space-y-2">
              {archivedVisions.map(v => (
                <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background/30 opacity-60">
                  <span className="text-xl">{v.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{v.name}</p>
                    <p className="text-[9px] text-foreground-muted uppercase font-mono">Archived · {v.archivedAt}</p>
                  </div>
                  <span className="text-xs font-mono text-foreground-muted">{v.progressPercent}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
