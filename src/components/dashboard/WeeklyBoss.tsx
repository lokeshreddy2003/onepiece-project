'use client';
import { useState } from 'react';
import { Swords, Gift, Target, Plus, Pencil, Trash2, X, Calendar } from 'lucide-react';
import { Card, Progress, Button } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { WeeklyBoss } from '@/types';

const inputCls = 'w-full bg-background border border-border-strong rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all duration-300';
const labelCls = 'block text-[10px] font-bold tracking-[0.15em] uppercase text-foreground-muted mb-1.5';

interface BossModalProps {
  initial?: Partial<WeeklyBoss>;
  onClose: () => void;
  onSave: (data: Omit<WeeklyBoss, 'id'>) => void;
}

function BossModal({ initial, onClose, onSave }: BossModalProps) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [rewardXP, setRewardXP] = useState(initial?.rewardXP || 100);
  const [potentialUnlock, setPotentialUnlock] = useState(initial?.potentialUnlock || '');
  const [completionRate, setCompletionRate] = useState(initial?.completionRate || 0);
  const [deadline, setDeadline] = useState(initial?.deadline || '');

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      rewardXP: Number(rewardXP),
      potentialUnlock: potentialUnlock.trim() || 'No special unlock',
      completionRate: Number(completionRate),
      deadline: deadline || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-card-elevated border border-border-strong rounded-3xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.7)] animate-[scaleIn_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-foreground tracking-tight">
            {initial?.id ? 'Edit Weekly Boss' : 'Summon New Weekly Boss'}
          </h3>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 scrollbar-none">
          <div>
            <label className={labelCls}>Boss Name *</label>
            <input className={inputCls} placeholder="e.g. Procrastination" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea className={`${inputCls} resize-none h-18`} placeholder="Describe this challenge..." value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>XP Reward</label>
              <input type="number" className={inputCls} value={rewardXP} onChange={e => setRewardXP(Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>Unlock Reward</label>
              <input className={inputCls} placeholder="e.g. Treasure Chest" value={potentialUnlock} onChange={e => setPotentialUnlock(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Deadline</label>
              <input type="date" className={inputCls} value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Progress ({completionRate}%)</label>
              <input type="range" min="0" max="100" className="w-full accent-primary mt-3" value={completionRate} onChange={e => setCompletionRate(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="ghost" size="md" className="flex-1 border border-border-strong" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="md" className="flex-1" onClick={handleSave}>
            {initial?.id ? 'Save Changes' : 'Summon Boss'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function WeeklyBoss() {
  const { bosses, addBoss, updateBoss, deleteBoss } = useStore();
  const [modal, setModal] = useState<{ mode: 'create' | 'edit'; boss?: WeeklyBoss } | null>(null);

  return (
    <>
      <Card variant="primary" padding="lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-background border border-border-strong text-danger">
              <Swords className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground tracking-tight">Weekly Bosses</h2>
              <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Real-Life Foes</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-foreground-muted text-xs font-mono">{bosses.length} Active</span>
            <button
              onClick={() => setModal({ mode: 'create' })}
              className="p-1.5 rounded-lg bg-background border border-border hover:border-border-strong text-primary transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {bosses.map((boss) => {
            return (
              <div
                key={boss.id}
                className="bg-background-secondary border border-border rounded-2xl p-5 hover:border-border-strong transition-all duration-300 group relative"
              >
                {/* Actions overlay on hover */}
                <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => setModal({ mode: 'edit', boss })}
                    className="p-1.5 rounded-lg hover:bg-white/[0.05] text-foreground-muted hover:text-foreground transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteBoss(boss.id)}
                    className="p-1.5 rounded-lg hover:bg-danger/10 text-foreground-muted hover:text-danger transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex justify-between items-start mb-3 pr-12">
                  <div>
                    <h3 className="text-foreground font-bold text-base tracking-tight mb-1">{boss.name}</h3>
                    <p className="text-foreground-muted text-xs leading-relaxed max-w-md">{boss.description}</p>
                    {boss.deadline && (
                      <p className="text-[10px] text-foreground-muted flex items-center gap-1 mt-1.5 font-mono">
                        <Calendar className="w-3 h-3 text-primary" />
                        Deadline: {boss.deadline}
                      </p>
                    )}
                  </div>
                  <span className="text-[9px] font-bold tracking-widest uppercase text-danger bg-danger/10 border border-danger/20 px-2.5 py-1 rounded-full shrink-0">
                    Boss
                  </span>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="mb-1.5 flex justify-between text-[10px] font-semibold tracking-widest uppercase text-foreground-muted">
                    <span>Completion Rate</span>
                    <span>{boss.completionRate}%</span>
                  </div>
                  <Progress value={boss.completionRate} variant="coral" size="sm" />
                </div>

                {/* Rewards */}
                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
                  <div className="flex items-center gap-1.5 text-foreground-muted text-[10px] font-semibold tracking-widest uppercase shrink-0">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Rewards:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-[9px] font-bold bg-primary/10 text-primary border border-border-gold px-2.5 py-0.5 rounded-full">
                      +{boss.rewardXP} XP
                    </span>
                    <span className="flex items-center gap-1 text-[9px] font-semibold bg-success/10 text-success border border-success/20 px-2.5 py-0.5 rounded-full">
                      <Target className="w-3 h-3" />
                      Unlock: {boss.potentialUnlock}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {modal?.mode === 'create' && (
        <BossModal
          onClose={() => setModal(null)}
          onSave={data => addBoss(data)}
        />
      )}

      {modal?.mode === 'edit' && modal.boss && (
        <BossModal
          initial={modal.boss}
          onClose={() => setModal(null)}
          onSave={data => updateBoss(modal.boss!.id, data)}
        />
      )}
    </>
  );
}
