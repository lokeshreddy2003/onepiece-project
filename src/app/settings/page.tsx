'use client';
import { useState, useRef, useEffect } from 'react';
import Header from "@/components/layout/Header";
import { useStore } from "@/lib/store";
import { Card, Button } from "@/components/ui";
import { Sliders, User, Anchor, Shield, Coins, Gift, Compass, ChevronDown, Plus, Trash2, Ship, Crown, Target, Swords, Eye, ArrowUp, ArrowDown } from 'lucide-react';
import { ConfigService, type GameplayConfig } from '@/services/ConfigService';
import type { Island, LifeVision, VisionCategory } from '@/types';
import { VisionService } from '@/services/VisionService';

const inputCls = 'w-full bg-background border border-border-strong rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all';
const labelCls = 'block text-[10px] font-bold tracking-[0.15em] uppercase text-foreground-muted mb-1.5';

export default function SettingsPage() {
  const { player, updateCaptain, setProfilePhoto, islands, updateIslands, goals, updateGoals, missions, updateMission, visions, updateVisions, logout } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  // Form states for Wanted Poster
  const [name, setName] = useState(player.name);
  const [crewName, setCrewName] = useState(player.crewName || 'Straw Hat Crew');
  const [title, setTitle] = useState(player.title);
  const [nextGoal, setNextGoal] = useState(player.nextGoal);
  
  // Fleet & Crew Manager states
  const [activeShip, setActiveShip] = useState(player.activeShip || 'Going Merry');
  const [crewRank, setCrewRank] = useState(player.crewRank || 'Super Rookie');

  // Gameplay config states
  const [gameConfig, setGameConfig] = useState<GameplayConfig>(() => ConfigService.getConfig());

  // Pirate King weights states
  const [levelW, setLevelW] = useState(player.pirateKingWeights?.levelWeight ?? 20);
  const [journeyW, setJourneyW] = useState(player.pirateKingWeights?.journeyWeight ?? 20);
  const [hakiW, setHakiW] = useState(player.pirateKingWeights?.hakiWeight ?? 20);
  const [colsW, setColsW] = useState(player.pirateKingWeights?.collectionsWeight ?? 15);
  const [achieveW, setAchieveW] = useState(player.pirateKingWeights?.achievementsWeight ?? 10);
  const [bossesW, setBossesW] = useState(player.pirateKingWeights?.bossesWeight ?? 10);
  const [streakW, setStreakW] = useState(player.pirateKingWeights?.streakWeight ?? 5);

  // Local state for edit inputs
  const [easyXP, setEasyXP] = useState(gameConfig.xp.easy);
  const [mediumXP, setMediumXP] = useState(gameConfig.xp.medium);
  const [hardXP, setHardXP] = useState(gameConfig.xp.hard);
  const [bossXP, setBossXP] = useState(gameConfig.xp.boss);

  const [baseXP, setBaseXP] = useState(gameConfig.level.baseXP);
  const [growthMultiplier, setGrowthMultiplier] = useState(gameConfig.level.growthMultiplier);
  const [maxLevel, setMaxLevel] = useState(gameConfig.level.maxLevel);

  const [observationMultiplier, setObservationMultiplier] = useState(gameConfig.haki.observationMultiplier);
  const [armamentMultiplier, setArmamentMultiplier] = useState(gameConfig.haki.armamentMultiplier);
  const [conquerorMultiplier, setConquerorMultiplier] = useState(gameConfig.haki.conquerorMultiplier);
  const [rewardMultiplier, setRewardMultiplier] = useState(gameConfig.haki.rewardMultiplier);

  const [bountyBase, setBountyBase] = useState(gameConfig.bounty.baseMultiplier);
  const [bountyCurve, setBountyCurve] = useState(gameConfig.bounty.growthCurve);

  // Islands list local state
  const [localIslands, setLocalIslands] = useState<Island[]>(islands);

  // Custom rewards form state
  const [rewardName, setRewardName] = useState('');
  const [rewardType, setRewardType] = useState<'Devil Fruit' | 'Weapon' | 'Achievement' | 'Title'>('Devil Fruit');
  const [rewardCondition, setRewardCondition] = useState('');
  const [rewardDesc, setRewardDesc] = useState('');
  const [rewardIcon, setRewardIcon] = useState('🍎');

  // Active section tracking
  const [activeSection, setActiveSection] = useState('profile-settings');

  // Goal Designer states
  const [gName, setGName] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gCat, setGCat] = useState('Discipline');
  const [gIcon, setGIcon] = useState('🎯');
  const [gColor, setGColor] = useState('#D4AF37');
  const [gHaki, setGHaki] = useState<'Observation' | 'Armament' | 'Conqueror'>('Observation');
  const [gReward, setGReward] = useState('');

  // Milestone Designer states
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [mName, setMName] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mIsBoss, setMIsBoss] = useState(false);
  const [mReward, setMReward] = useState('');
  const [targetTaskId, setTargetTaskId] = useState('');

  // Vision Manager states
  const VISION_CATEGORIES: VisionCategory[] = ['Health','Career','Learning','Business','Finance','Relationships','Creativity','Travel','Custom'];
  const [vName, setVName] = useState('');
  const [vDesc, setVDesc] = useState('');
  const [vCat, setVCat] = useState<VisionCategory>('Health');
  const [vIcon, setVIcon] = useState('🌟');
  const [vColor, setVColor] = useState('#D4AF37');
  const [vLinkGoalId, setVLinkGoalId] = useState('');
  const [vLinkVisionId, setVLinkVisionId] = useState('');
  const [visionFormOpen, setVisionFormOpen] = useState(false);

  const handleCreateVision = () => {
    if (!vName.trim()) return;
    const today = new Date().toISOString().split('T')[0];
    const newVision: LifeVision = {
      id: `vision-${Date.now()}`,
      name: vName.trim(),
      description: vDesc.trim(),
      category: vCat,
      priority: visions.filter(v => v.status === 'Active').length + 1,
      status: 'Active',
      color: vColor,
      icon: vIcon,
      goalIds: [],
      progressPercent: 0,
      createdAt: today,
    };
    updateVisions([...visions, newVision]);
    setVName(''); setVDesc(''); setVCat('Health'); setVIcon('🌟'); setVColor('#D4AF37');
    setVisionFormOpen(false);
  };

  const handleLinkGoalToVision = () => {
    if (!vLinkVisionId || !vLinkGoalId) return;
    updateVisions(VisionService.attachGoal(visions, vLinkVisionId, vLinkGoalId));
    setVLinkGoalId(''); setVLinkVisionId('');
  };

  const handleArchiveVision = (id: string) => {
    updateVisions(VisionService.archive(visions, id));
  };

  const handleReorderVision = (id: string, direction: 'up' | 'down') => {
    const activeVisions = VisionService.sorted(visions).filter(v => v.status === 'Active');
    const idx = activeVisions.findIndex(v => v.id === id);
    const newPriority = direction === 'up' ? Math.max(1, idx) : idx + 2;
    updateVisions(VisionService.reorder(visions, id, newPriority));
  };

  // Sync edits if store changes
  useEffect(() => {
    setName(player.name);
    setCrewName(player.crewName);
    setTitle(player.title);
    setNextGoal(player.nextGoal);
    setActiveShip(player.activeShip);
    setCrewRank(player.crewRank);
  }, [player]);

  useEffect(() => {
    setLocalIslands(islands);
  }, [islands]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result as string;
      setProfilePhoto(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    updateCaptain({
      name: name.trim() || player.name,
      crewName: crewName.trim() || undefined,
      title: title.trim() || player.title,
      nextGoal: nextGoal.trim() || player.nextGoal,
    } as any);
  };

  const handleSaveFleetCrew = () => {
    updateCaptain({
      activeShip,
      crewRank: crewRank.trim() || player.crewRank
    });
  };

  const handleSavePirateKingRules = () => {
    updateCaptain({
      pirateKingWeights: {
        levelWeight: levelW,
        journeyWeight: journeyW,
        hakiWeight: hakiW,
        collectionsWeight: colsW,
        achievementsWeight: achieveW,
        bossesWeight: bossesW,
        streakWeight: streakW
      }
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  // Config updates
  const saveGameplayConfig = (patch: Partial<GameplayConfig>) => {
    const updated = ConfigService.updateConfig(patch);
    setGameConfig(updated);
    updateCaptain({});
  };

  const handleSaveXP = () => {
    saveGameplayConfig({
      xp: { easy: easyXP, medium: mediumXP, hard: hardXP, boss: bossXP }
    });
  };

  const handleSaveLevel = () => {
    saveGameplayConfig({
      level: { baseXP, growthMultiplier, maxLevel }
    });
  };

  const handleSaveHaki = () => {
    saveGameplayConfig({
      haki: { observationMultiplier, armamentMultiplier, conquerorMultiplier, rewardMultiplier }
    });
  };

  const handleSaveBounty = () => {
    saveGameplayConfig({
      bounty: { baseMultiplier: bountyBase, growthCurve: bountyCurve }
    });
  };

  const handleUpdateIslands = () => {
    updateIslands(localIslands);
  };

  const handleLocalIslandChange = (idx: number, patch: Partial<Island>) => {
    setLocalIslands(prev => prev.map((is, i) => i === idx ? { ...is, ...patch } : is));
  };

  const handleAddReward = () => {
    if (!rewardName.trim()) return;
    const newReward = {
      id: crypto.randomUUID(),
      name: rewardName.trim(),
      type: rewardType,
      unlockCondition: rewardCondition.trim(),
      description: rewardDesc.trim(),
      icon: rewardIcon.trim(),
      unlocked: false
    };
    const nextRewards = [...gameConfig.customRewards, newReward];
    saveGameplayConfig({ customRewards: nextRewards });
    setRewardName('');
    setRewardCondition('');
    setRewardDesc('');
  };

  const handleDeleteReward = (id: string) => {
    const nextRewards = gameConfig.customRewards.filter(r => r.id !== id);
    saveGameplayConfig({ customRewards: nextRewards });
  };

  const handleRestoreDefaults = () => {
    const ok = confirm("Are you sure you want to restore default gameplay settings?");
    if (ok) {
      const defaults = ConfigService.restoreDefaults();
      setGameConfig(defaults);
      
      setEasyXP(defaults.xp.easy);
      setMediumXP(defaults.xp.medium);
      setHardXP(defaults.xp.hard);
      setBossXP(defaults.xp.boss);

      setBaseXP(defaults.level.baseXP);
      setGrowthMultiplier(defaults.level.growthMultiplier);
      setMaxLevel(defaults.level.maxLevel);

      setObservationMultiplier(defaults.haki.observationMultiplier);
      setArmamentMultiplier(defaults.haki.armamentMultiplier);
      setConquerorMultiplier(defaults.haki.conquerorMultiplier);
      setRewardMultiplier(defaults.haki.rewardMultiplier);

      setBountyBase(defaults.bounty.baseMultiplier);
      setBountyCurve(defaults.bounty.growthCurve);

      updateCaptain({});
    }
  };

  const calculatePreviewBounty = (xp: number) => {
    return Math.max(0, Math.floor(bountyBase * Math.pow(xp, bountyCurve)));
  };

  const handleCreateGoal = () => {
    if (!gName.trim()) return;
    const newGoal: any = {
      id: `goal-${crypto.randomUUID()}`,
      name: gName.trim(),
      description: gDesc.trim(),
      category: gCat,
      status: 'Active',
      startDate: new Date().toISOString().split('T')[0],
      targetDate: new Date(Date.now() + 30 * 24 * 3600000).toISOString().split('T')[0],
      progressPercent: 0,
      rewardName: gReward.trim(),
      icon: gIcon.trim() || '🎯',
      color: gColor,
      relatedHaki: gHaki,
      milestones: []
    };
    const nextGoals = [...goals, newGoal];
    updateGoals(nextGoals);
    
    setGName('');
    setGDesc('');
    setGReward('');
  };

  const handleCreateMilestone = () => {
    if (!selectedGoalId || !mName.trim()) return;
    const mId = `ms-${crypto.randomUUID()}`;
    const newMilestone = {
      id: mId,
      goalId: selectedGoalId,
      name: mName.trim(),
      description: mDesc.trim(),
      completionRate: 0,
      taskIds: targetTaskId ? [targetTaskId] : [],
      rewardName: mReward.trim(),
      status: 'Pending' as const,
      isBossBattle: mIsBoss
    };

    const nextGoals = goals.map(g => {
      if (g.id === selectedGoalId) {
        return {
          ...g,
          milestones: [...(g.milestones || []), newMilestone],
          currentMilestoneId: g.currentMilestoneId || mId
        };
      }
      return g;
    });

    updateGoals(nextGoals);

    if (targetTaskId) {
      updateMission(targetTaskId, { milestoneId: mId });
    }

    setMName('');
    setMDesc('');
    setMReward('');
    setMIsBoss(false);
    setTargetTaskId('');
  };

  const handleDeleteGoal = (gId: string) => {
    const nextGoals = goals.filter(g => g.id !== gId);
    updateGoals(nextGoals);
  };

  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className="flex-1 flex flex-col min-h-full bg-transparent relative page-enter">
      <Header />

      <div className="px-6 md:px-8 pb-16 flex-1 relative z-10">
        <div className="max-w-4xl mx-auto flex flex-col gap-6 md:gap-8">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-background border border-border-strong text-primary">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Captain's Command Room</h2>
              <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Game Administration Center & Legacy Parameters</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar navigation */}
            <div className="md:col-span-4 sticky top-6 flex flex-col gap-1 bg-background-secondary/20 border border-border p-2 rounded-2xl">
              <div className="p-3 text-[10px] font-bold tracking-widest text-foreground-muted uppercase">Admin Ledger</div>
              
              <button 
                onClick={() => scrollToSection('profile-settings')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'profile-settings' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <User className="w-4 h-4 shrink-0" /> 👤 Wanted Poster
              </button>

              <button 
                onClick={() => scrollToSection('voyage-settings')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'voyage-settings' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Anchor className="w-4 h-4 shrink-0" /> ⚓ Voyage Planner
              </button>

              <button 
                onClick={() => scrollToSection('fleet-settings')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'fleet-settings' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Ship className="w-4 h-4 shrink-0" /> ⛵ Fleet & Crew
              </button>

              <button 
                onClick={() => scrollToSection('pirateking-settings')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'pirateking-settings' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Crown className="w-4 h-4 shrink-0" /> 👑 Pirate King Rules
              </button>

              <button 
                onClick={() => scrollToSection('goal-designer')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'goal-designer' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Target className="w-4 h-4 shrink-0" /> 🎯 Goal Designer
              </button>

              <button 
                onClick={() => scrollToSection('combat-rules')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'combat-rules' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" /> ⚔ Combat Rules
              </button>

              <button 
                onClick={() => scrollToSection('rewards-rules')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'rewards-rules' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Gift className="w-4 h-4 shrink-0" /> 🎁 Rewards Ledger
              </button>

              <button 
                onClick={() => scrollToSection('world-rules')}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all ${
                  activeSection === 'world-rules' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" /> 📜 World Rules
              </button>
            </div>

            {/* Main Panels */}
            <div className="md:col-span-8 space-y-6">
              
              {/* Wanted Poster */}
              <Card id="profile-settings" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <User className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Wanted Poster</h3>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-5">
                    <div className="w-18 h-18 rounded-2xl bg-background-secondary border-2 border-border-gold overflow-hidden flex items-center justify-center relative">
                      {player.profilePhoto ? (
                        <img src={player.profilePhoto} alt="Captain Preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary/40 text-2xl font-bold">{player.name.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <Button variant="ghost" size="sm" className="border border-border-strong mr-2 text-xs" onClick={() => fileRef.current?.click()}>
                        Upload Photo
                      </Button>
                      <Button variant="ghost" size="sm" className="text-danger hover:bg-danger/10 text-xs" onClick={() => setProfilePhoto(null)}>
                        Reset
                      </Button>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                      <p className="text-[10px] text-foreground-muted mt-2 leading-relaxed">
                        Recommended size: 400x500px aspect ratio.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Captain Name</label>
                    <input className={inputCls} value={name} onChange={e => setName(e.target.value)} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Crew Name</label>
                      <input className={inputCls} value={crewName} onChange={e => setCrewName(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Captain Title</label>
                      <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Next Milestone Goal</label>
                    <input className={inputCls} value={nextGoal} onChange={e => setNextGoal(e.target.value)} />
                  </div>

                  <div className="pt-4 border-t border-border flex justify-end">
                    <Button variant="primary" size="md" onClick={handleSaveProfile}>
                      Save Poster
                    </Button>
                  </div>
                </div>
              </Card>

              {/* ⚓ Voyage Planner (Grand Line Editor) */}
              <Card id="voyage-settings" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Anchor className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Voyage Planner</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Customize grand line story arcs, goals and requirements</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-primary/10">
                    {localIslands.map((island, idx) => (
                      <div key={island.name} className="p-4 border border-border-strong rounded-2xl bg-background/50 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.03] pb-2">
                          <span className="text-xs font-black text-foreground">{island.name}</span>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer text-[10px] text-foreground-muted">
                              <input 
                                type="checkbox" 
                                checked={island.unlocked} 
                                onChange={e => handleLocalIslandChange(idx, { unlocked: e.target.checked })}
                                className="rounded border-border bg-background text-primary focus:ring-0 w-3.5 h-3.5" 
                              />
                              Unlocked
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer text-[10px] text-foreground-muted">
                              <input 
                                type="checkbox" 
                                checked={island.isCurrent} 
                                onChange={e => handleLocalIslandChange(idx, { isCurrent: e.target.checked })}
                                className="rounded border-border bg-background text-primary focus:ring-0 w-3.5 h-3.5" 
                              />
                              Active Voyage
                            </label>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>XP Requirement</label>
                            <input 
                              type="number" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground font-mono outline-none" 
                              value={island.xpRequirement} 
                              onChange={e => handleLocalIslandChange(idx, { xpRequirement: Number(e.target.value) })}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Level Req</label>
                            <input 
                              type="number" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-foreground font-mono outline-none" 
                              value={island.levelRequirement} 
                              onChange={e => handleLocalIslandChange(idx, { levelRequirement: Number(e.target.value) })}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className={labelCls}>Obs Haki Req</label>
                            <input 
                              type="number" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1.5 text-[11px] text-foreground font-mono outline-none" 
                              value={island.hakiRequirements?.Observation ?? 0} 
                              onChange={e => handleLocalIslandChange(idx, { 
                                hakiRequirements: { 
                                  ...(island.hakiRequirements || { Observation: 0, Armament: 0, Conqueror: 0 }), 
                                  Observation: Number(e.target.value) 
                                } 
                              })}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Arm Haki Req</label>
                            <input 
                              type="number" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1.5 text-[11px] text-foreground font-mono outline-none" 
                              value={island.hakiRequirements?.Armament ?? 0} 
                              onChange={e => handleLocalIslandChange(idx, { 
                                hakiRequirements: { 
                                  ...(island.hakiRequirements || { Observation: 0, Armament: 0, Conqueror: 0 }), 
                                  Armament: Number(e.target.value) 
                                } 
                              })}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Conq Haki Req</label>
                            <input 
                              type="number" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1.5 text-[11px] text-foreground font-mono outline-none" 
                              value={island.hakiRequirements?.Conqueror ?? 0} 
                              onChange={e => handleLocalIslandChange(idx, { 
                                hakiRequirements: { 
                                  ...(island.hakiRequirements || { Observation: 0, Armament: 0, Conqueror: 0 }), 
                                  Conqueror: Number(e.target.value) 
                                } 
                              })}
                            />
                          </div>
                        </div>

                        <div className="border-t border-white/[0.03] pt-2 space-y-2">
                          <label className="block text-[9px] font-black tracking-wider text-primary uppercase">Boss Battle Goal</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className={labelCls}>Boss Name</label>
                              <input 
                                type="text" 
                                className="w-full bg-background border border-border-strong rounded-lg px-2 py-1 text-[11px] text-foreground outline-none" 
                                value={island.bossBattle?.name ?? ''} 
                                onChange={e => handleLocalIslandChange(idx, { 
                                  bossBattle: { 
                                    ...(island.bossBattle || { name: '', objective: '', targetValue: 1, currentProgress: 0, completed: false, rewardXP: 100, difficulty: 'Easy' }), 
                                    name: e.target.value 
                                  } 
                                })}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Goal Target Value</label>
                              <input 
                                type="number" 
                                className="w-full bg-background border border-border-strong rounded-lg px-2 py-1 text-[11px] text-foreground font-mono outline-none" 
                                value={island.bossBattle?.targetValue ?? 1} 
                                onChange={e => handleLocalIslandChange(idx, { 
                                  bossBattle: { 
                                    ...(island.bossBattle || { name: '', objective: '', targetValue: 1, currentProgress: 0, completed: false, rewardXP: 100, difficulty: 'Easy' }), 
                                    targetValue: Number(e.target.value) 
                                  } 
                                })}
                              />
                            </div>
                          </div>
                          <div>
                            <label className={labelCls}>Objective Description</label>
                            <input 
                              type="text" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1 text-[11px] text-foreground outline-none" 
                              value={island.bossBattle?.objective ?? ''} 
                              placeholder="e.g. Complete 25 Workouts"
                              onChange={e => handleLocalIslandChange(idx, { 
                                bossBattle: { 
                                  ...(island.bossBattle || { name: '', objective: '', targetValue: 1, currentProgress: 0, completed: false, rewardXP: 100, difficulty: 'Easy' }), 
                                  objective: e.target.value 
                                } 
                              })}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 border-t border-white/[0.03] pt-2">
                          <div>
                            <label className={labelCls}>Reward Type</label>
                            <select 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1 text-[11px] text-foreground outline-none"
                              value={island.rewardType}
                              onChange={e => handleLocalIslandChange(idx, { rewardType: e.target.value as any })}
                            >
                              <option value="Title">Title</option>
                              <option value="Weapon">Weapon</option>
                              <option value="Devil Fruit">Devil Fruit</option>
                              <option value="Achievement">Achievement</option>
                              <option value="Theme">Theme</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>Reward Name</label>
                            <input 
                              type="text" 
                              className="w-full bg-background border border-border-strong rounded-lg px-2 py-1 text-[11px] text-foreground outline-none" 
                              value={island.rewardName} 
                              onChange={e => handleLocalIslandChange(idx, { rewardName: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-border">
                    <Button variant="primary" size="md" onClick={handleUpdateIslands}>
                      Update Voyage Plan
                    </Button>
                  </div>
                </div>
              </Card>

              {/* ⛵ Fleet & Crew Manager */}
              <Card id="fleet-settings" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Ship className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Fleet & Crew Manager</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Deploy custom ships and set command crew ranks</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Active Command Ship</label>
                      <select 
                        className="w-full bg-background border border-border-strong rounded-xl px-3 py-2.5 text-xs text-foreground outline-none"
                        value={activeShip}
                        onChange={e => setActiveShip(e.target.value)}
                      >
                        {(player.unlockedShips || ['Going Merry']).map(ship => (
                          <option key={ship} value={ship}>{ship}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Custom Crew Rank</label>
                      <input className={inputCls} value={crewRank} onChange={e => setCrewRank(e.target.value)} />
                    </div>
                  </div>

                  <div className="p-3.5 border border-border rounded-xl bg-background/40">
                    <p className="text-[9px] font-bold text-foreground-muted uppercase tracking-wider mb-2">Fleet Registry</p>
                    <div className="flex flex-wrap gap-2">
                      {(player.unlockedShips || ['Going Merry']).map(ship => (
                        <span key={ship} className="inline-flex items-center gap-1 text-[9px] font-bold tracking-wider uppercase bg-primary/10 border border-primary/20 text-primary px-2.5 py-1 rounded-full">
                          ⛵ {ship}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-border">
                    <Button variant="primary" size="md" onClick={handleSaveFleetCrew}>
                      Save Fleet Settings
                    </Button>
                  </div>
                </div>
              </Card>

              {/* 👑 Pirate King Rules */}
              <Card id="pirateking-settings" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Crown className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Pirate King Rules</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Configure relative weights for Pirate King Progression percentage</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Level Weight</label>
                      <input type="number" className={inputCls} value={levelW} onChange={e => setLevelW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Journey Stops Weight</label>
                      <input type="number" className={inputCls} value={journeyW} onChange={e => setJourneyW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Haki Mastery Weight</label>
                      <input type="number" className={inputCls} value={hakiW} onChange={e => setHakiW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Collections Weight</label>
                      <input type="number" className={inputCls} value={colsW} onChange={e => setColsW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Achievements Weight</label>
                      <input type="number" className={inputCls} value={achieveW} onChange={e => setAchieveW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Boss Victories Weight</label>
                      <input type="number" className={inputCls} value={bossesW} onChange={e => setBossesW(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>Longest Streak Weight</label>
                      <input type="number" className={inputCls} value={streakW} onChange={e => setStreakW(Number(e.target.value))} />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-border">
                    <Button variant="primary" size="md" onClick={handleSavePirateKingRules}>
                      Save Weighted Rules
                    </Button>
                  </div>
                </div>
              </Card>

              {/* 🎯 Goal Designer */}
              <Card id="goal-designer" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Target className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Goal Designer</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Design hierarchical goals, milestones, and boss battle challenges</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Create Goal Form */}
                  <div className="p-4 border border-primary/10 bg-primary/5 rounded-2xl space-y-3.5">
                    <h4 className="text-[10px] font-black tracking-widest text-primary uppercase flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5" /> Design New Goal
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Goal Name</label>
                        <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g. Master React Core" value={gName} onChange={e => setGName(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Category</label>
                        <select className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" value={gCat} onChange={e => setGCat(e.target.value)}>
                          <option value="Discipline">Discipline</option>
                          <option value="Knowledge">Knowledge</option>
                          <option value="Health">Health</option>
                          <option value="Wealth">Wealth</option>
                          <option value="Social">Social</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Haki Association</label>
                        <select className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" value={gHaki} onChange={e => setGHaki(e.target.value as any)}>
                          <option value="Observation">Observation</option>
                          <option value="Armament">Armament</option>
                          <option value="Conqueror">Conqueror</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Icon Emoji</label>
                        <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none text-center" value={gIcon} onChange={e => setGIcon(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Theme Color</label>
                        <input type="color" className="w-full bg-background border border-border-strong rounded-xl h-8 px-1 py-0.5 outline-none cursor-pointer" value={gColor} onChange={e => setGColor(e.target.value)} />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Goal Reward Name</label>
                      <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g. React Master Title" value={gReward} onChange={e => setGReward(e.target.value)} />
                    </div>

                    <div>
                      <label className={labelCls}>Goal Description</label>
                      <textarea className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none h-14 resize-none" placeholder="Explain the high level vision..." value={gDesc} onChange={e => setGDesc(e.target.value)} />
                    </div>

                    <div className="flex justify-end pt-1">
                      <Button variant="primary" size="sm" onClick={handleCreateGoal}>
                        Deploy Goal
                      </Button>
                    </div>
                  </div>

                  {/* Add Milestone Form */}
                  {goals.length > 0 && (
                    <div className="p-4 border border-border bg-background-secondary/30 rounded-2xl space-y-3.5">
                      <h4 className="text-[10px] font-black tracking-widest text-foreground-muted uppercase flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5 text-primary" /> Add Milestone to Goal
                      </h4>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Target Goal</label>
                          <select 
                            className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none"
                            value={selectedGoalId}
                            onChange={e => setSelectedGoalId(e.target.value)}
                          >
                            <option value="">-- Select Goal --</option>
                            {goals.map(g => (
                              <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Milestone Name</label>
                          <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g. Complete 5 Practice labs" value={mName} onChange={e => setMName(e.target.value)} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Milestone Reward Item</label>
                          <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g. Scholar Title" value={mReward} onChange={e => setMReward(e.target.value)} />
                        </div>
                        <div className="flex items-center gap-2 pt-6 pl-1 select-none">
                          <input 
                            type="checkbox" 
                            id="is-boss-check"
                            checked={mIsBoss}
                            onChange={e => setMIsBoss(e.target.checked)}
                            className="rounded border-border bg-background text-primary focus:ring-0 w-4 h-4 cursor-pointer"
                          />
                          <label htmlFor="is-boss-check" className="text-xs font-bold text-foreground cursor-pointer flex items-center gap-1">
                            <Swords className="w-3.5 h-3.5 text-danger" /> Mark as Boss Battle
                          </label>
                        </div>
                      </div>

                      {/* Task association selector */}
                      <div>
                        <label className={labelCls}>Associate unassigned task</label>
                        <select 
                          className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none"
                          value={targetTaskId}
                          onChange={e => setTargetTaskId(e.target.value)}
                        >
                          <option value="">-- Choose Task --</option>
                          {missions.filter(m => !m.milestoneId).map(m => (
                            <option key={m.id} value={m.id}>{m.title} ({m.difficulty})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelCls}>Milestone Description</label>
                        <textarea className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none h-12 resize-none" placeholder="Milestone objective details..." value={mDesc} onChange={e => setMDesc(e.target.value)} />
                      </div>

                      <div className="flex justify-end pt-1">
                        <Button variant="primary" size="sm" onClick={handleCreateMilestone} disabled={!selectedGoalId}>
                          Add Milestone
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Goals List reviewer */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">Active Vision Goals ({goals.length})</h4>
                    <div className="space-y-2">
                      {goals.map(g => (
                        <div key={g.id} className="p-3.5 border border-border rounded-2xl bg-background/30 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{g.icon}</span>
                            <div>
                              <p className="text-xs font-bold text-foreground">{g.name}</p>
                              <p className="text-[9px] text-foreground-muted uppercase font-mono tracking-widest mt-0.5">
                                {g.milestones?.length || 0} Milestones • {g.progressPercent}% Completed
                              </p>
                            </div>
                          </div>
                          <button onClick={() => handleDeleteGoal(g.id)} className="p-1.5 rounded hover:bg-danger/10 text-foreground-muted hover:text-danger transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </Card>

              {/* ⚔ Combat Rules */}
              <Card id="combat-rules" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Shield className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Combat Rules</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Configure XP weights, level math formulas and Haki weights</p>
                  </div>
                </div>

                <div className="space-y-4">
                  
                  {/* Collapsible XP settings */}
                  <details className="group border border-border rounded-2xl p-4 [&_summary::-webkit-details-marker]:hidden cursor-pointer" open>
                    <summary className="flex justify-between items-center font-bold text-xs uppercase tracking-wider text-foreground hover:text-primary transition-colors outline-none select-none">
                      <span>XP Category Weights</span>
                      <ChevronDown className="w-4 h-4 transition-transform duration-300 group-open:rotate-180 text-foreground-muted" />
                    </summary>
                    <div className="mt-4 pt-4 border-t border-border space-y-4 cursor-default" onClick={e => e.stopPropagation()}>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Easy XP</label>
                          <input type="number" className={inputCls} value={easyXP} onChange={e => setEasyXP(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Medium XP</label>
                          <input type="number" className={inputCls} value={mediumXP} onChange={e => setMediumXP(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Hard XP</label>
                          <input type="number" className={inputCls} value={hardXP} onChange={e => setHardXP(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Boss XP</label>
                          <input type="number" className={inputCls} value={bossXP} onChange={e => setBossXP(Number(e.target.value))} />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm" className="border border-primary/20 text-primary" onClick={handleSaveXP}>
                          Apply XP weights
                        </Button>
                      </div>
                    </div>
                  </details>

                  {/* Collapsible Level Formulas */}
                  <details className="group border border-border rounded-2xl p-4 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                    <summary className="flex justify-between items-center font-bold text-xs uppercase tracking-wider text-foreground hover:text-primary transition-colors outline-none select-none">
                      <span>Level Progression Factor</span>
                      <ChevronDown className="w-4 h-4 transition-transform duration-300 group-open:rotate-180 text-foreground-muted" />
                    </summary>
                    <div className="mt-4 pt-4 border-t border-border space-y-4 cursor-default" onClick={e => e.stopPropagation()}>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className={labelCls}>Base XP</label>
                          <input type="number" className={inputCls} value={baseXP} onChange={e => setBaseXP(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Growth Exponent</label>
                          <input type="number" step="0.1" className={inputCls} value={growthMultiplier} onChange={e => setGrowthMultiplier(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Scale Limit Ref</label>
                          <input type="number" className={inputCls} value={maxLevel} onChange={e => setMaxLevel(Number(e.target.value))} />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm" className="border border-primary/20 text-primary" onClick={handleSaveLevel}>
                          Apply Level Factors
                        </Button>
                      </div>
                    </div>
                  </details>

                  {/* Collapsible Haki Tuners */}
                  <details className="group border border-border rounded-2xl p-4 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                    <summary className="flex justify-between items-center font-bold text-xs uppercase tracking-wider text-foreground hover:text-primary transition-colors outline-none select-none">
                      <span>Haki Discipline Weights</span>
                      <ChevronDown className="w-4 h-4 transition-transform duration-300 group-open:rotate-180 text-foreground-muted" />
                    </summary>
                    <div className="mt-4 pt-4 border-t border-border space-y-4 cursor-default" onClick={e => e.stopPropagation()}>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Observation Haki</label>
                          <input type="number" step="0.1" className={inputCls} value={observationMultiplier} onChange={e => setObservationMultiplier(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Armament Haki</label>
                          <input type="number" step="0.1" className={inputCls} value={armamentMultiplier} onChange={e => setArmamentMultiplier(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Conqueror Haki</label>
                          <input type="number" step="0.1" className={inputCls} value={conquerorMultiplier} onChange={e => setConquerorMultiplier(Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>Future placeholder</label>
                          <input type="number" step="0.1" className={inputCls} value={rewardMultiplier} onChange={e => setRewardMultiplier(Number(e.target.value))} disabled />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm" className="border border-primary/20 text-primary" onClick={handleSaveHaki}>
                          Apply Haki Weights
                        </Button>
                      </div>
                    </div>
                  </details>

                </div>
              </Card>

              {/* 💰 Treasury (Bounty & metrics) */}
              <Card id="treasury-rules" variant="primary" padding="lg" className="hidden">
                {/* Kept hidden or incorporated cleanly */}
              </Card>

              {/* 🎁 Rewards Ledger */}
              <Card id="rewards-rules" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Gift className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Rewards Ledger</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Register milestone unlock conditions for items and collectibles</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 border border-primary/10 bg-primary/5 rounded-2xl space-y-3">
                    <h4 className="text-[10px] font-bold tracking-widest text-primary uppercase flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5" /> Register Collectible Reward
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Item Name</label>
                        <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g. Gryphon Saber" value={rewardName} onChange={e => setRewardName(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Item Type</label>
                        <select className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" value={rewardType} onChange={e => setRewardType(e.target.value as any)}>
                          <option value="Devil Fruit">Devil Fruit</option>
                          <option value="Weapon">Weapon</option>
                          <option value="Achievement">Achievement</option>
                          <option value="Title">Title</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className={labelCls}>Unlock Condition Rule</label>
                        <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none" placeholder="e.g., streak:30 or level:50" value={rewardCondition} onChange={e => setRewardCondition(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Emoji Icon</label>
                        <input className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none text-center" value={rewardIcon} onChange={e => setRewardIcon(e.target.value)} />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea className="w-full bg-background border border-border-strong rounded-xl px-3 py-2 text-xs text-foreground outline-none h-12 resize-none" placeholder="Collectible descriptions..." value={rewardDesc} onChange={e => setRewardDesc(e.target.value)} />
                    </div>

                    <div className="flex justify-end">
                      <Button variant="primary" size="sm" onClick={handleAddReward}>
                        Register Reward
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[9px] font-bold tracking-widest text-foreground-muted uppercase">Registered Milestones ({gameConfig.customRewards.length})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {gameConfig.customRewards.map(reward => (
                        <div key={reward.id} className="p-3 border border-border rounded-xl bg-background/40 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xl shrink-0">{reward.icon}</span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-foreground truncate">{reward.name}</p>
                              <p className="text-[9px] text-primary uppercase font-mono tracking-widest mt-0.5">{reward.type}</p>
                            </div>
                          </div>
                          <button onClick={() => handleDeleteReward(reward.id)} className="p-1 rounded hover:bg-danger/10 text-foreground-muted hover:text-danger transition-colors shrink-0">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* 🌟 Vision Manager */}
              <Card id="vision-manager" variant="primary" padding="lg">
                <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-primary" />
                    <div>
                      <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Vision Manager</h3>
                      <p className="text-[10px] text-foreground-muted mt-0.5">Create, prioritise and manage your Life Visions</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setVisionFormOpen(o => !o)}
                    className="flex items-center gap-1.5 text-xs border border-border">
                    <Plus className="w-3.5 h-3.5" /> New Vision
                  </Button>
                </div>

                <div className="space-y-5">

                  {/* Create form */}
                  {visionFormOpen && (
                    <div className="p-4 border border-primary/20 bg-primary/5 rounded-2xl space-y-3">
                      <h4 className="text-[10px] font-black tracking-widest text-primary uppercase">New Life Vision</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Vision Name</label>
                          <input className={inputCls} placeholder="e.g. Physical Mastery" value={vName} onChange={e => setVName(e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Icon Emoji</label>
                          <input className={inputCls} placeholder="💪" value={vIcon} onChange={e => setVIcon(e.target.value)} />
                        </div>
                      </div>
                      <div>
                        <label className={labelCls}>Description</label>
                        <textarea className={`${inputCls} h-16 resize-none`} placeholder="What does achieving this vision mean to you?" value={vDesc} onChange={e => setVDesc(e.target.value)} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Category</label>
                          <select className={inputCls} value={vCat} onChange={e => setVCat(e.target.value as VisionCategory)}>
                            {VISION_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Theme Color</label>
                          <input type="color" className="w-full h-10 rounded-xl border border-border-strong bg-background cursor-pointer" value={vColor} onChange={e => setVColor(e.target.value)} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <Button variant="ghost" size="sm" onClick={() => setVisionFormOpen(false)}>Cancel</Button>
                        <Button variant="primary" size="sm" onClick={handleCreateVision} disabled={!vName.trim()}>Create Vision</Button>
                      </div>
                    </div>
                  )}

                  {/* Link Goal to Vision */}
                  <div className="p-4 border border-border rounded-2xl bg-background/30 space-y-3">
                    <h4 className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">Link Goal to Vision</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Select Vision</label>
                        <select className={inputCls} value={vLinkVisionId} onChange={e => setVLinkVisionId(e.target.value)}>
                          <option value="">-- Choose Vision --</option>
                          {visions.filter(v => v.status === 'Active').map(v => (
                            <option key={v.id} value={v.id}>{v.icon} {v.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Select Goal</label>
                        <select className={inputCls} value={vLinkGoalId} onChange={e => setVLinkGoalId(e.target.value)}>
                          <option value="">-- Choose Goal --</option>
                          {goals.filter(g => g.status === 'Active').map(g => (
                            <option key={g.id} value={g.id}>{g.icon} {g.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button variant="primary" size="sm" onClick={handleLinkGoalToVision}
                        disabled={!vLinkVisionId || !vLinkGoalId}>
                        Link Goal
                      </Button>
                    </div>
                  </div>

                  {/* Active Visions list */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] font-black tracking-widest text-foreground-muted uppercase">
                      Active Visions ({visions.filter(v => v.status === 'Active').length})
                    </h4>
                    {VisionService.sorted(visions).filter(v => v.status === 'Active').map((vision, idx, arr) => (
                      <div key={vision.id}
                        className="p-3.5 border rounded-2xl bg-background/30 flex items-center justify-between gap-3"
                        style={{ borderColor: `${vision.color}30` }}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-xl">{vision.icon}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-foreground truncate">{vision.name}</p>
                            <p className="text-[9px] text-foreground-muted uppercase font-mono tracking-widest mt-0.5">
                              {vision.category} · Priority {vision.priority} · {vision.goalIds.length} goal{vision.goalIds.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button onClick={() => handleReorderVision(vision.id, 'up')}
                            disabled={idx === 0}
                            className="p-1.5 rounded hover:bg-background text-foreground-muted hover:text-foreground transition-colors disabled:opacity-20">
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleReorderVision(vision.id, 'down')}
                            disabled={idx === arr.length - 1}
                            className="p-1.5 rounded hover:bg-background text-foreground-muted hover:text-foreground transition-colors disabled:opacity-20">
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleArchiveVision(vision.id)}
                            className="p-1.5 rounded hover:bg-danger/10 text-foreground-muted hover:text-danger transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {visions.filter(v => v.status === 'Active').length === 0 && (
                      <p className="text-center text-xs text-foreground-muted py-6 italic">
                        No active visions. Create one above to begin your legend.
                      </p>
                    )}
                  </div>

                </div>
              </Card>

              {/* 📜 World Rules */}
              <Card id="world-rules" variant="primary" padding="lg">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <Compass className="w-4 h-4 text-primary" />
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">World Rules</h3>
                    <p className="text-[10px] text-foreground-muted mt-0.5">Manage backups, notifications, and settings resets</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-background/50 border border-border-strong rounded-xl p-4">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">World Theme selection</h4>
                      <p className="text-[10px] text-foreground-muted mt-0.5">Dark theme is mandatory for pirate charts.</p>
                    </div>
                    <select className="bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground outline-none" disabled>
                      <option value="dark">Deep Ocean (Dark)</option>
                    </select>
                  </div>

                  <div className="flex justify-between items-center bg-background/50 border border-border-strong rounded-xl p-4">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Daily Briefing Startup Modal</h4>
                      <p className="text-[10px] text-foreground-muted mt-0.5">Toggle full-screen overlay daily greetings when loading cabin.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={player.settings?.dailyBriefingEnabled !== false}
                        onChange={e => {
                          updateCaptain({
                            settings: {
                              ...player.settings,
                              dailyBriefingEnabled: e.target.checked
                            }
                          } as any);
                        }}
                        className="rounded border-border bg-background text-primary focus:ring-0 w-4 h-4 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="pt-4 border-t border-border flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Reset Command Desk</h4>
                      <p className="text-[10px] text-foreground-muted mt-0.5">Restore original default settings and multipliers.</p>
                    </div>
                    <Button variant="ghost" size="md" className="text-danger hover:bg-danger/10 border border-danger/25 text-xs font-bold" onClick={handleRestoreDefaults}>
                      Restore defaults
                    </Button>
                  </div>

                  <div className="pt-4 border-t border-border flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Leave the Ship</h4>
                      <p className="text-[10px] text-foreground-muted mt-0.5">Sign out of your active captain session securely.</p>
                    </div>
                    <Button variant="ghost" size="md" className="text-danger hover:bg-danger/10 border border-danger/25 text-xs font-bold" onClick={logout}>
                      Sign Out
                    </Button>
                  </div>
                </div>
              </Card>

            </div>

          </div>

          <div className="h-12" />

        </div>
      </div>
    </div>
  );
}
