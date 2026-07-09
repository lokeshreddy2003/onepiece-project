'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Compass, CheckCircle2, Lock, ChevronLeft, ChevronRight,
  Anchor, MapPin, Gift, Zap, ArrowRight, X, Star, ShieldAlert, Award, Sliders, Save, Plus, ArrowUpRight, Ship, Compass as CompassIcon
} from 'lucide-react';
import { Progress, Button } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { Island, IslandBoss, Saga } from '@/types';
import { PirateKingService } from '@/services/PirateKingService';

const labelCls = 'block text-[9px] font-bold tracking-widest uppercase text-foreground-muted mb-1.5';

// ─── Side Panel Drawer with Boss Battle Editor ─────────────────────────────────
function IslandPanel({ 
  island, 
  index, 
  total, 
  onClose,
  player
}: {
  island: Island;
  index: number;
  total: number;
  onClose: () => void;
  player: any;
}) {
  const { updateIslandBossProgress } = useStore();
  const isCompleted = island.completed;
  const isCurrent = island.isCurrent;
  const isLocked = !island.unlocked;

  // Editing state for custom Boss Battle
  const [isEditingBoss, setIsEditingBoss] = useState(false);
  const [bossName, setBossName] = useState(island.bossBattle.name);
  const [bossObjective, setBossObjective] = useState(island.bossBattle.objective);
  const [bossTarget, setBossTarget] = useState(island.bossBattle.targetValue);
  const [bossProgress, setBossProgress] = useState(island.bossBattle.currentProgress);

  useEffect(() => {
    setBossName(island.bossBattle.name);
    setBossObjective(island.bossBattle.objective);
    setBossTarget(island.bossBattle.targetValue);
    setBossProgress(island.bossBattle.currentProgress);
    setIsEditingBoss(false);
  }, [island]);

  const handleSaveBossEdit = () => {
    const updatedBoss: IslandBoss = {
      ...island.bossBattle,
      name: bossName.trim() || island.bossBattle.name,
      objective: bossObjective.trim() || island.bossBattle.objective,
      targetValue: Math.max(1, bossTarget),
      currentProgress: Math.min(Math.max(0, bossProgress), Math.max(1, bossTarget)),
      completed: bossProgress >= Math.max(1, bossTarget),
    };

    const store = (window as any).lrpg_store_ref;
    if (store) {
      const nextIslands = store.islands.map((is: Island) => 
        is.name === island.name ? { ...is, bossBattle: updatedBoss } : is
      );
      store.updateIslands(nextIslands);
    }
    setIsEditingBoss(false);
  };

  const handleIncrementProgress = () => {
    updateIslandBossProgress(island.name, 1);
  };

  const obsLevel = player.haki.find((h: any) => h.name === 'Observation')?.level ?? 1;
  const armLevel = player.haki.find((h: any) => h.name === 'Armament')?.level ?? 1;
  const conqLevel = player.haki.find((h: any) => h.name === 'Conqueror')?.level ?? 1;

  const obsMet = obsLevel >= island.hakiRequirements.Observation;
  const armMet = armLevel >= island.hakiRequirements.Armament;
  const conqMet = conqLevel >= island.hakiRequirements.Conqueror;
  const levelMet = player.level >= island.levelRequirement;
  const xpMet = player.cumulativeXP >= island.xpRequirement;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />

      <div
        className="relative z-10 w-full md:w-[400px] md:h-full h-[85vh] bg-card-elevated border-t md:border-t-0 md:border-l border-border-strong flex flex-col overflow-hidden"
        style={{ animation: 'slideIn 0.3s cubic-bezier(0.4,0,0.2,1) forwards' }}
        onClick={e => e.stopPropagation()}
      >
        {isCurrent && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />
        )}
        {isCompleted && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-success to-transparent" />
        )}

        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center ${
              isCurrent
                ? 'bg-primary/15 border-primary text-primary'
                : isCompleted
                ? 'bg-success/10 border-success text-success'
                : 'bg-background border-border-strong text-foreground-muted'
            }`}>
              {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : isCurrent ? <Anchor className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-foreground-muted mb-0.5">
                Stop {index + 1} of {total}
              </p>
              <h3 className="text-lg font-extrabold text-foreground tracking-tight">{island.name}</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-white/[0.05] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Badge */}
        <div className="px-6 pt-5 pb-2">
          <span className={`inline-flex items-center gap-1.5 text-[9px] font-black tracking-[0.25em] uppercase px-3 py-1.5 rounded-full border ${
            isCurrent
              ? 'text-primary bg-primary/10 border-primary/30 shadow-[0_0_12px_rgba(212,175,55,0.15)]'
              : isCompleted
              ? 'text-success bg-success/10 border-success/30'
              : 'text-foreground-muted bg-background border-border-strong'
          }`}>
            {isCurrent ? '⚓ Active Voyage Anchor' : isCompleted ? '✓ Conquered stop' : '🔒 Locked stop'}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5 scrollbar-none">
          
          <div>
            <p className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted mb-1.5">Sailing Arc Summary</p>
            <p className="text-foreground-secondary text-xs leading-relaxed">{island.arcSummary || island.description}</p>
          </div>

          {/* Departure requirements */}
          <div className="bg-background-secondary/40 border border-border rounded-2xl p-4 space-y-3.5">
            <p className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-primary" /> Departure Requirements
            </p>
            
            <div className="space-y-2.5 font-mono text-[10px]">
              <div className="flex items-center justify-between">
                <span className={levelMet ? 'text-success' : 'text-foreground-muted'}>Overall Level {island.levelRequirement}</span>
                <span className={`font-bold ${levelMet ? 'text-success' : 'text-foreground-muted'}`}>
                  {player.level} / {island.levelRequirement} {levelMet ? '✓' : '✗'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={xpMet ? 'text-success' : 'text-foreground-muted'}>Overall XP {island.xpRequirement.toLocaleString()}</span>
                <span className={`font-bold ${xpMet ? 'text-success' : 'text-foreground-muted'}`}>
                  {player.cumulativeXP.toLocaleString()} / {island.xpRequirement.toLocaleString()} {xpMet ? '✓' : '✗'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={obsMet ? 'text-success' : 'text-foreground-muted'}>Observation Haki Level {island.hakiRequirements?.Observation ?? 0}</span>
                <span className={`font-bold ${obsMet ? 'text-success' : 'text-foreground-muted'}`}>
                  Lvl {obsLevel} / Lvl {island.hakiRequirements?.Observation ?? 0} {obsMet ? '✓' : '✗'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={armMet ? 'text-success' : 'text-foreground-muted'}>Armament Haki Level {island.hakiRequirements?.Armament ?? 0}</span>
                <span className={`font-bold ${armMet ? 'text-success' : 'text-foreground-muted'}`}>
                  Lvl {armLevel} / Lvl {island.hakiRequirements?.Armament ?? 0} {armMet ? '✓' : '✗'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={conqMet ? 'text-success' : 'text-foreground-muted'}>Conqueror Haki Level {island.hakiRequirements?.Conqueror ?? 0}</span>
                <span className={`font-bold ${conqMet ? 'text-success' : 'text-foreground-muted'}`}>
                  Lvl {conqLevel} / Lvl {island.hakiRequirements?.Conqueror ?? 0} {conqMet ? '✓' : '✗'}
                </span>
              </div>
            </div>
          </div>

          {/* Island Boss Battle Section */}
          <div className="bg-background-secondary/40 border border-border rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-danger" /> Custom Arc Boss Battle
              </p>
              <button 
                onClick={() => setIsEditingBoss(!isEditingBoss)}
                className="text-[9px] font-bold tracking-wider text-primary hover:underline uppercase flex items-center gap-1"
              >
                {isEditingBoss ? 'Cancel' : <><Sliders className="w-3 h-3" /> Edit Goal</>}
              </button>
            </div>

            {isEditingBoss ? (
              <div className="space-y-3 pt-1">
                <div>
                  <label className={labelCls}>Boss Name</label>
                  <input className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none" value={bossName} onChange={e => setBossName(e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>Goal Objective Description</label>
                  <input className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none" value={bossObjective} onChange={e => setBossObjective(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Current Progress</label>
                    <input type="number" className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none font-mono" value={bossProgress} onChange={e => setBossProgress(Number(e.target.value))} />
                  </div>
                  <div>
                    <label className={labelCls}>Target Target Value</label>
                    <input type="number" className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none font-mono" value={bossTarget} onChange={e => setBossTarget(Number(e.target.value))} />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingBoss(false)} className="text-xs">Cancel</Button>
                  <Button variant="primary" size="sm" onClick={handleSaveBossEdit} className="text-xs flex items-center gap-1"><Save className="w-3 h-3" /> Save Goal</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="text-xs font-extrabold text-foreground">{island.bossBattle?.name || 'Default Boss'}</h4>
                    <p className="text-[10px] text-foreground-muted mt-1 leading-relaxed">{island.bossBattle?.objective || 'No goal set'}</p>
                  </div>
                  <span className={`text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border ${
                    island.bossBattle?.completed ? 'text-success border-success/20 bg-success/5' : 'text-primary border-primary/20 bg-primary/5'
                  }`}>
                    {island.bossBattle?.completed ? 'Defeated' : island.bossBattle?.difficulty || 'Easy'}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-foreground-muted">
                    <span>Objective progress</span>
                    <span>{island.bossBattle?.currentProgress ?? 0} / {island.bossBattle?.targetValue ?? 1}</span>
                  </div>
                  <Progress value={Math.round(((island.bossBattle?.currentProgress ?? 0) / (island.bossBattle?.targetValue ?? 1)) * 100)} variant={island.bossBattle?.completed ? 'emerald' : 'gold'} size="xs" />
                </div>

                {isCurrent && !island.bossBattle?.completed && (
                  <div className="pt-1 flex gap-2">
                    <Button variant="primary" size="sm" className="w-full text-xs py-1.5 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5" onClick={handleIncrementProgress}>
                      <Plus className="w-3.5 h-3.5" /> Log 1 Progress Action
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Completion Reward */}
          <div className="bg-background-secondary/40 border border-border-gold/20 rounded-2xl p-4">
            <p className="text-[9px] font-bold tracking-widest uppercase text-foreground-muted mb-2 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-primary" /> Conquest Reward
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xl">🏆</span>
              <div>
                <p className="text-foreground text-xs font-bold">{island.rewardName || island.reward}</p>
                <p className="text-[9px] text-primary uppercase font-mono tracking-wider mt-0.5">{island.rewardType || 'Title'} Item</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-5 border-t border-border bg-background/20 text-center font-mono text-[9px] text-foreground-muted uppercase">
          {isCompleted ? '✓ Conquered Stop' : isCurrent ? '⚓ Complete requirements to departure' : '🔒 Navigate here sequentially'}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @media (max-width: 768px) {
          @keyframes slideIn {
            from { transform: translateY(100%); opacity: 0; }
            to   { transform: translateY(0);    opacity: 1; }
          }
        }
      `}</style>
    </div>
  );
}

// ─── Island Node ─────────────────────────────────────────────────────────────
function IslandNode({ 
  island, 
  index, 
  onClick,
  activeShip
}: {
  island: Island;
  index: number;
  onClick: () => void;
  activeShip: string;
}) {
  const isCompleted = island.completed;
  const isCurrent = island.isCurrent;

  return (
    <div className="flex flex-col items-center shrink-0 w-36 relative group cursor-pointer" onClick={onClick}>
      {index > 0 && (
        <div className={`absolute left-0 top-[27px] w-1/2 h-[2px] ${island.unlocked ? 'bg-primary/30' : 'bg-border-strong'}`} />
      )}
      <div className={`absolute right-0 top-[27px] w-1/2 h-[2px] ${island.unlocked ? 'bg-primary/30' : 'bg-border-strong'}`} />

      {/* Node circle */}
      <div
        className={`relative z-10 w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 mb-3 ${
          isCompleted
            ? 'bg-success/10 border-success text-success hover:scale-110 hover:shadow-[0_0_16px_rgba(16,185,129,0.25)]'
            : isCurrent
            ? 'bg-primary/20 border-primary scale-110 shadow-[0_0_28px_rgba(201,168,76,0.45)] text-primary'
            : 'bg-background border-border-strong text-foreground-muted/40 hover:border-border-strong hover:text-foreground-muted'
        }`}
        style={isCurrent ? { animation: 'pulse-glow 2.5s ease-in-out infinite' } : undefined}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-5 h-5" />
        ) : isCurrent ? (
          <div className="relative flex flex-col items-center justify-center animate-bounce">
            <span className="text-xl">⛵</span>
            <span className="absolute -bottom-1.5 text-[7px] font-black text-primary uppercase bg-background px-1 rounded-sm border border-primary/20">{activeShip.split(' ')[0]}</span>
          </div>
        ) : (
          <Lock className="w-4 h-4 opacity-50 group-hover:opacity-80 transition-opacity" />
        )}
        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-primary/20" />
      </div>

      <span className="text-[9px] font-bold tracking-widest text-foreground-muted/50 mb-1 font-mono">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className={`text-[11px] font-bold text-center leading-snug px-1 max-w-[128px] ${
        isCurrent ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-foreground-muted/50'
      }`}>
        {island.name}
      </span>

      <span className={`text-[8px] font-mono tracking-widest uppercase mt-1.5 px-2 py-0.5 rounded-full border ${
        isCurrent
          ? 'text-primary border-primary/20 bg-primary/5'
          : isCompleted
          ? 'text-success border-success/15 bg-success/5'
          : 'text-foreground-muted/40 border-border/50 bg-transparent'
      }`}>
        {isCurrent ? 'Current' : isCompleted ? 'Passed' : 'Locked'}
      </span>
    </div>
  );
}

// ─── Main Timeline Page Component ───────────────────────────────────────────
export default function IslandTimeline() {
  const store = useStore();
  const { islands, player } = store;
  const [selectedIsland, setSelectedIsland] = useState<{ island: Island; index: number } | null>(null);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (window as any).lrpg_store_ref = store;
    return () => {
      delete (window as any).lrpg_store_ref;
    };
  }, [store]);

  // Cinematic Sailing Modal State
  const [cinematicIsland, setCinematicIsland] = useState<string | null>(null);
  const prevIslandRef = useRef(player.currentIsland);

  useEffect(() => {
    if (player.currentIsland && player.currentIsland !== prevIslandRef.current) {
      const prevIdx = islands.findIndex(i => i.name === prevIslandRef.current);
      const currentIdx = islands.findIndex(i => i.name === player.currentIsland);
      if (currentIdx > prevIdx) {
        setCinematicIsland(player.currentIsland);
      }
      prevIslandRef.current = player.currentIsland;
    }
  }, [player.currentIsland, islands]);

  const totalIslands = islands.length;
  const completedCount = islands.filter(i => i.completed).length;
  
  // Calculate dynamic Pirate King progress percent!
  const pkProgress = PirateKingService.calculateProgress(player, islands, player.pirateKingWeights);

  const currentIdx = islands.findIndex(i => i.isCurrent);
  const currentIsland = currentIdx >= 0 ? islands[currentIdx] : islands[0];
  const prevIsland = currentIdx > 0 ? islands[currentIdx - 1] : null;
  const nextIsland = currentIdx < islands.length - 1 ? islands[currentIdx + 1] : null;

  useEffect(() => {
    if (!scrollRef.current || currentIdx < 0) return;
    const nodeWidth = 160;
    const scrollTarget = Math.max(0, currentIdx * nodeWidth - scrollRef.current.clientWidth / 2 + nodeWidth / 2);
    scrollRef.current.scrollTo({ left: scrollTarget, behavior: 'smooth' });
  }, [currentIdx]);

  const handleScroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
  };

  // Group islands by Saga
  const sagas: Saga[] = player.sagas || [];

  return (
    <>
      <div className="space-y-6">
        
        {/* Pirate King Progress Banner */}
        <div className="bg-gradient-to-r from-background-secondary to-card border border-border rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/10 transition-all duration-700" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-background border border-border-strong text-primary shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                <CompassIcon className="w-6 h-6 animate-spin-slow" style={{ animationDuration: '20s' }} />
              </div>
              <div>
                <span className="text-[10px] font-black tracking-[0.25em] text-primary uppercase">Legacy of the Pirate King</span>
                <h2 className="text-xl font-black text-foreground tracking-tight mt-0.5">Sailing to the One Piece</h2>
                <p className="text-foreground-muted text-[10px] uppercase font-mono mt-1 flex items-center gap-3">
                  <span>⚓ Active ship: <span className="text-foreground font-bold">{player.activeShip || 'Going Merry'}</span></span>
                  <span>🏴‍☠️ Crew Rank: <span className="text-foreground font-bold">{player.crewRank || 'Super Rookie'}</span></span>
                </p>
              </div>
            </div>
            
            <div className="w-full md:w-64 text-right flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-foreground-muted">
                <span>Pirate King Progress</span>
                <span className="text-primary font-black font-mono text-sm">{pkProgress}%</span>
              </div>
              <Progress value={pkProgress} variant="gold" size="sm" />
              <p className="text-[9px] text-foreground-muted italic leading-relaxed">
                Calculated from Haki, Islands, Levels, Streaks and Trophies.
              </p>
            </div>
          </div>
        </div>

        {/* Saga timeline status boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          {sagas.slice(0, 5).map(saga => {
            const sagaIslands = islands.filter(i => saga.islands.includes(i.name));
            const completed = sagaIslands.filter(i => i.completed).length;
            const percent = Math.round((completed / sagaIslands.length) * 100) || 0;
            return (
              <div key={saga.name} className="bg-card border border-border rounded-2xl p-3 flex flex-col justify-between">
                <div>
                  <p className="text-[8px] font-black text-foreground-muted tracking-widest uppercase truncate">{saga.name}</p>
                  <p className="text-foreground font-bold text-xs mt-1">{percent}% complete</p>
                </div>
                <div className="mt-3">
                  <Progress value={percent} variant={percent === 100 ? 'emerald' : 'cyan'} size="xs" />
                </div>
              </div>
            );
          })}
        </div>

        {/* World Map interactive route */}
        <div className="bg-card border border-border rounded-3xl overflow-hidden">
          
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2 bg-background/50 border border-border p-1 rounded-xl">
              {(['all', 'unlocked', 'locked'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all ${
                    filter === f ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-foreground-muted text-[10px] font-mono mr-2 hidden sm:block">
                Click islands to open logs & battle plans
              </span>
              <button
                onClick={() => handleScroll('left')}
                className="p-2 rounded-xl bg-background border border-border hover:border-border-strong text-foreground-muted hover:text-foreground transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleScroll('right')}
                className="p-2 rounded-xl bg-background border border-border hover:border-border-strong text-foreground-muted hover:text-foreground transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-8 py-10 bg-background-secondary/20">
            <div ref={scrollRef} className="flex items-start gap-4 overflow-x-auto scrollbar-none" style={{ scrollBehavior: 'smooth' }}>
              {islands
                .map((island, i) => ({ island, i }))
                .filter(({ island }) => {
                  if (filter === 'unlocked') return island.unlocked;
                  if (filter === 'locked') return !island.unlocked;
                  return true;
                })
                .map(({ island, i }) => (
                  <IslandNode
                    key={island.name}
                    island={island}
                    index={i}
                    onClick={() => setSelectedIsland({ island, index: i })}
                    activeShip={player.activeShip || 'Going Merry'}
                  />
                ))}
              <div className="shrink-0 w-8" />
            </div>
          </div>

          <div className="px-6 py-3 border-t border-border flex flex-wrap items-center gap-4 bg-background/30">
            {[
              { color: 'bg-success border-success/40', label: 'Conquered Stop' },
              { color: 'bg-primary/20 border-primary/40', label: 'Active Voyage Stop' },
              { color: 'bg-background border-border-strong', label: 'Locked stop' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded border ${l.color}`} />
                <span className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted">{l.label}</span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Side details drawer */}
      {selectedIsland && (
        <IslandPanel
          island={selectedIsland.island}
          index={selectedIsland.index}
          total={totalIslands}
          onClose={() => setSelectedIsland(null)}
          player={player}
        />
      )}

      {/* ─── CINEMATIC SAILING MODAL ─── */}
      {cinematicIsland && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/90 backdrop-blur-md" onClick={() => setCinematicIsland(null)} />
          <div className="relative z-10 w-full max-w-md bg-card-elevated border border-border-gold rounded-3xl p-8 text-center shadow-[0_24px_80px_rgba(212,175,55,0.35)] animate-[scaleIn_0.3s_cubic-bezier(0.34,1.56,0.64,1)]">
            <span className="text-6xl block animate-bounce mb-4">⛵</span>
            
            <p className="text-[10px] font-black tracking-[0.3em] uppercase text-primary mb-2">New Island Reached</p>
            <h3 className="text-2xl font-black text-foreground tracking-tight mb-4">{cinematicIsland}</h3>
            
            <div className="p-4 bg-background/50 border border-border rounded-2xl italic text-foreground-muted text-xs leading-relaxed mb-6">
              "The crew sets sail toward a new adventure. The high seas call, and another legendary story arc begins!"
            </div>

            <div className="flex justify-center">
              <Button variant="primary" size="md" className="px-8 shadow-[0_4px_16px_rgba(212,175,55,0.25)] flex items-center gap-1" onClick={() => setCinematicIsland(null)}>
                Set Sail <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
