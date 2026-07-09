'use client';
import { useState, useEffect, useRef } from 'react';
import { Plus, Clock, Zap, Check, Swords, Pencil, Trash2, X } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { Mission, Difficulty, HakiType, RepeatType, MissionCategory } from '@/types';

import { ConfigService } from '@/services/ConfigService';

// ─── Helpers ────────────────────────────────────────────────────────────────

const difficultyStyles: Record<Difficulty, string> = {
  Easy:   'text-success bg-success/10 border-success/20',
  Medium: 'text-primary bg-primary/10 border-primary/20',
  Hard:   'text-health bg-health/10 border-health/20',
  Boss:   'text-danger bg-danger/10 border-danger/25',
};

const hakiStyles: Record<HakiType, string> = {
  Observation: 'text-progress bg-progress/10 border-progress/20',
  Armament:    'text-primary  bg-primary/10  border-primary/20',
  Conqueror:   'text-level    bg-level/10    border-level/20',
};

// ─── Mission Form ───────────────────────────────────────────────────────────

const inputCls = 'w-full bg-background border border-border-strong rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all duration-300';
const labelCls = 'block text-[10px] font-bold tracking-[0.15em] uppercase text-foreground-muted mb-1.5';

interface MissionFormData {
  title: string;
  description: string;
  difficulty: Difficulty;
  xp: number;
  estimatedTime: string;
  repeat: RepeatType;
  haki: HakiType;
  category: MissionCategory;
  deadline?: string;
}

const defaultForm: MissionFormData = {
  title: '', description: '', difficulty: 'Medium', xp: 40,
  estimatedTime: '30 mins', repeat: 'Daily', haki: 'Observation', category: 'Discipline',
};

function RadioGroup<T extends string>({
  label, options, value, onChange,
}: { label: string; options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <button key={o} type="button" onClick={() => onChange(o)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold tracking-wide border transition-all duration-200 ${
              value === o
                ? 'bg-primary/15 text-primary border-primary/40'
                : 'bg-background border-border-strong text-foreground-muted hover:text-foreground'
            }`}
          >{o}</button>
        ))}
      </div>
    </div>
  );
}

interface MissionModalProps {
  initial?: MissionFormData & { id?: string };
  onClose: () => void;
  onSave: (data: MissionFormData) => void;
}

function MissionModal({ initial, onClose, onSave }: MissionModalProps) {
  // Determine dynamic default for new tasks
  const config = ConfigService.getConfig().xp;
  const modalDefaultForm: MissionFormData = {
    ...defaultForm,
    xp: config.medium,
  };

  const [form, setForm] = useState<MissionFormData>(initial || modalDefaultForm);
  const set = <K extends keyof MissionFormData>(k: K, v: MissionFormData[K]) =>
    setForm(prev => ({ ...prev, [k]: v }));

  const handleDifficultyChange = (v: Difficulty) => {
    let xp = config.medium;
    if (v === 'Easy') xp = config.easy;
    else if (v === 'Hard') xp = config.hard;
    else if (v === 'Boss') xp = config.boss;
    
    setForm(prev => ({ ...prev, difficulty: v, xp }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-card-elevated border border-border-strong rounded-3xl p-7 shadow-[0_24px_80px_rgba(0,0,0,0.7)] animate-[scaleIn_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-foreground tracking-tight">
            {initial?.id ? 'Edit Mission' : 'New Mission'}
          </h3>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 scrollbar-none">
          <div>
            <label className={labelCls}>Mission Name *</label>
            <input className={inputCls} placeholder="What must be conquered?" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea className={`${inputCls} resize-none h-18`} placeholder="Optional details..." value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <RadioGroup<Difficulty> label="Difficulty" options={['Easy','Medium','Hard','Boss']} value={form.difficulty} onChange={handleDifficultyChange} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>XP Reward</label>
              <input type="number" className={inputCls} value={form.xp} onChange={e => set('xp', Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>Est. Duration</label>
              <input className={inputCls} placeholder="e.g. 45 mins" value={form.estimatedTime} onChange={e => set('estimatedTime', e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Deadline (optional)</label>
            <input type="date" className={inputCls} value={form.deadline ?? ''} onChange={e => set('deadline', e.target.value)} />
          </div>
          <RadioGroup<RepeatType> label="Frequency" options={['Daily','Weekly','Monthly']} value={form.repeat} onChange={v => set('repeat', v)} />
          <RadioGroup<HakiType> label="Assign Haki" options={['Observation','Armament','Conqueror']} value={form.haki} onChange={v => set('haki', v)} />
          <RadioGroup<MissionCategory> label="Category" options={['Health','Knowledge','Discipline','Wealth','Social']} value={form.category} onChange={v => set('category', v)} />
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="ghost" size="md" className="flex-1 border border-border-strong" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="md" className="flex-1" onClick={() => { if (form.title.trim()) { onSave(form); onClose(); } }}>
            {initial?.id ? 'Save Changes' : 'Add Mission'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Mission Card ────────────────────────────────────────────────────────────

function MissionCard({ mission, onToggle, onEdit, onDelete }: {
  mission: Mission;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`group flex items-start gap-3 p-4 rounded-2xl border transition-all duration-400 ${
      mission.completed
        ? 'border-transparent bg-transparent opacity-40 hover:opacity-60'
        : 'border-border bg-background-secondary hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)]'
    }`}>
      {/* Checkbox */}
      <button
        type="button"
        onClick={onToggle}
        className={`mt-0.5 w-5 h-5 rounded-md shrink-0 flex items-center justify-center border transition-all duration-300 pointer-events-auto cursor-pointer relative z-10 ${
          mission.completed
            ? 'bg-primary border-primary text-primary-foreground'
            : 'bg-transparent border-border-strong group-hover:border-primary/50 text-transparent'
        }`}
      >
        <Check className="w-3 h-3 pointer-events-none" />
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`font-semibold text-sm leading-snug ${mission.completed ? 'line-through text-foreground-muted' : 'text-foreground'}`}>
            {mission.title}
          </span>
          <span className="text-[9px] font-mono tracking-widest text-foreground-muted uppercase shrink-0">{mission.repeat}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-primary text-[10px] font-bold">
            <Zap className="w-3 h-3" />+{mission.xp} XP
          </span>
          <span className="flex items-center gap-1 text-foreground-muted text-[10px]">
            <Clock className="w-3 h-3" />{mission.estimatedTime}
          </span>
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border ${difficultyStyles[mission.difficulty]}`}>
            {mission.difficulty === 'Boss' && <Swords className="inline-block w-2.5 h-2.5 mr-0.5" />}
            {mission.difficulty}
          </span>
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border ${hakiStyles[mission.haki]}`}>
            {mission.haki}
          </span>
        </div>
      </div>

      {/* Actions — appear on hover */}
      {!mission.completed && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-foreground-muted hover:text-foreground transition-colors">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-danger/10 text-foreground-muted hover:text-danger transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main ───────────────────────────────────────────────────────────────────

export default function TodaysMission({ className }: { className?: string }) {
  const { missions, addMission, updateMission, deleteMission, toggleMission } = useStore();
  const [modal, setModal] = useState<{ mode: 'create' | 'edit'; mission?: Mission } | null>(null);
  const completed = missions.filter(m => m.completed).length;

  const cardRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cardEl = cardRef.current;
    const listEl = listRef.current;
    if (!cardEl || !listEl) return;

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement;
      
      // If scrolling directly on or inside the scrollable list container, let native scrolling handle it
      if (listEl.contains(target) || target === listEl) {
        return;
      }

      // If scrolling on card padding, header, or buttons, programmatically scroll the list
      const isScrollable = listEl.scrollHeight > listEl.clientHeight;
      if (!isScrollable) return;

      listEl.scrollTop += e.deltaY;
      e.preventDefault();
    };

    cardEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      cardEl.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <>
      <Card ref={cardRef} variant="elevated" padding="xl" className={className}>
        <div className="flex items-start justify-between mb-7">
          <div>
            <h2 className="text-2xl font-bold text-foreground tracking-tight mb-1">Active Missions</h2>
            <p className="text-foreground-muted text-[10px] tracking-widest uppercase">
              {completed}/{missions.length} completed
            </p>
          </div>
          <button
            onClick={() => setModal({ mode: 'create' })}
            className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-border-gold text-primary px-4 py-2.5 rounded-xl text-[11px] font-bold tracking-widest uppercase transition-all duration-300 hover:shadow-[0_0_16px_rgba(201,168,76,0.18)] group"
          >
            <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-300" />
            Add
          </button>
        </div>

        <div ref={listRef} className="space-y-3 max-h-[380px] overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {missions.length === 0 && (
            <p className="text-center text-foreground-muted text-sm py-8">No missions yet. Add your first one.</p>
          )}
          {missions.map(m => (
            <MissionCard
              key={m.id}
              mission={m}
              onToggle={() => toggleMission(m.id)}
              onEdit={() => setModal({ mode: 'edit', mission: m })}
              onDelete={() => deleteMission(m.id)}
            />
          ))}
        </div>
      </Card>

      {modal?.mode === 'create' && (
        <MissionModal
          onClose={() => setModal(null)}
          onSave={form => addMission({ ...form, status: 'active' } as any)}
        />
      )}
      {modal?.mode === 'edit' && modal.mission && (
        <MissionModal
          initial={{ ...modal.mission } as any}
          onClose={() => setModal(null)}
          onSave={form => updateMission(modal.mission!.id, form)}
        />
      )}
    </>
  );
}
