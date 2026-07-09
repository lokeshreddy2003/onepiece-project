'use client';
import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { StorageService } from '@/services/StorageService';
import { EventPipeline } from '@/services/EventPipeline';
import { TaskEngine } from '@/services/TaskEngine';
import { JourneyService } from '@/services/JourneyService';
import { BossBattleService } from '@/services/BossBattleService';
import { HabitEngine } from '@/services/HabitEngine';
import { RewardService } from '@/services/RewardService';
import {
  INITIAL_CAPTAIN,
  INITIAL_MISSIONS,
  INITIAL_HAKI,
  WEEKLY_BOSSES,
  ALL_ISLANDS,
  DEVIL_FRUITS,
  LEGENDARY_WEAPONS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SAGAS,
  DEFAULT_PIRATE_KING_WEIGHTS,
  INITIAL_GOALS,
  INITIAL_HABITS,
  INITIAL_VISIONS,
} from './data';
import type {
  Mission,
  HakiSkill,
  CaptainProfile,
  WeeklyBoss,
  Island,
  DevilFruit,
  LegendaryWeapon,
  Achievement,
  LogEntry,
  ToastState,
  AppState,
  PlayerProfile,
  Saga,
  Goal,
  Milestone,
  Habit,
  LifeVision,
} from '@/types';

// ─── Default Player Profile Creator (Migration Safe) ──────────────────────────
const getInitialPlayer = (): PlayerProfile => {
  const saved = StorageService.get<PlayerProfile | null>('lrpg_player_profile', null);
  if (saved) {
    // Dynamically self-migrate missing legacy fields
    const updated: PlayerProfile = {
      ...saved,
      chronicle: saved.chronicle || [],
      sagas: saved.sagas || INITIAL_SAGAS,
      pirateKingWeights: saved.pirateKingWeights || DEFAULT_PIRATE_KING_WEIGHTS,
      crewRank: saved.crewRank || 'Super Rookie',
      unlockedShips: saved.unlockedShips || ['Going Merry'],
      activeShip: saved.activeShip || 'Going Merry',
      settings: {
        themeMode: saved.settings?.themeMode || 'dark',
        emailAlerts: saved.settings?.emailAlerts ?? true,
        pushAlerts: saved.settings?.pushAlerts ?? false,
        dailyBriefingEnabled: saved.settings?.dailyBriefingEnabled ?? true,
        lastBriefingShownDate: saved.settings?.lastBriefingShownDate,
      }
    };
    return updated;
  }

  // Backward compatibility migration from V2.2/2.3 keys
  const captain = StorageService.get<CaptainProfile>('lrpg_captain', INITIAL_CAPTAIN);
  const photo = StorageService.get<string | null>('lrpg_photo', null);
  const haki = StorageService.get<HakiSkill[]>('lrpg_haki', INITIAL_HAKI);
  const fruits = StorageService.get<DevilFruit[]>('lrpg_fruits', DEVIL_FRUITS);
  const weapons = StorageService.get<LegendaryWeapon[]>('lrpg_weapons', LEGENDARY_WEAPONS);
  const achievements = StorageService.get<Achievement[]>('lrpg_achievements', INITIAL_ACHIEVEMENTS);

  const migrated: PlayerProfile = {
    name: captain.name,
    title: captain.title,
    crewName: captain.crewName || 'Straw Hat Crew',
    level: captain.level,
    totalXP: captain.totalXP,
    nextLevelXP: captain.nextLevelXP,
    cumulativeXP: captain.cumulativeXP,
    bounty: captain.bounty,
    currentIsland: captain.currentIsland,
    streak: captain.streak,
    nextGoal: captain.nextGoal,
    haki: haki,
    reputation: {
      observationRate: 33,
      armamentRate: 33,
      conquerorRate: 34,
      dominantStyle: 'Balanced Explorer'
    },
    stats: captain.stats || {
      tasksCreated: 0,
      tasksCompleted: 0,
      completionRate: 0,
      currentStreak: captain.streak,
      longestStreak: captain.streak,
      averageDailyXP: 0
    },
    collections: {
      devilFruits: fruits,
      weapons: weapons,
      achievements: achievements,
      unlockedTitles: [captain.title]
    },
    settings: {
      themeMode: 'dark',
      emailAlerts: true,
      pushAlerts: false,
      dailyBriefingEnabled: true
    },
    profilePhoto: photo,
    chronicle: [],
    sagas: INITIAL_SAGAS,
    pirateKingWeights: DEFAULT_PIRATE_KING_WEIGHTS,
    crewRank: 'Super Rookie',
    unlockedShips: ['Going Merry'],
    activeShip: 'Going Merry'
  };

  StorageService.set('lrpg_player_profile', migrated);
  return migrated;
};

// ─── Store Shape ──────────────────────────────────────────────────────────────
interface StoreState {
  player: PlayerProfile;
  captain: CaptainProfile; // Alias of player for backwards compatibility
  profilePhoto: string | null;
  missions: Mission[];
  haki: HakiSkill[];
  bosses: WeeklyBoss[];
  islands: Island[];
  devilFruits: DevilFruit[];
  weapons: LegendaryWeapon[];
  achievements: Achievement[];
  logEntries: LogEntry[];
  toast: ToastState | null;
  goals: Goal[];
  habits: Habit[];
  visions: LifeVision[];
}

interface StoreActions {
  // Captain / Player
  updateCaptain: (patch: Partial<CaptainProfile>) => void;
  setProfilePhoto: (photo: string | null) => void;
  // Missions CRUD
  addMission: (m: Omit<Mission, 'id' | 'completed'>) => void;
  updateMission: (id: string, patch: Partial<Mission>) => void;
  deleteMission: (id: string) => void;
  toggleMission: (id: string) => void;
  // Bosses CRUD
  addBoss: (b: Omit<WeeklyBoss, 'id'>) => void;
  updateBoss: (id: string, patch: Partial<WeeklyBoss>) => void;
  deleteBoss: (id: string) => void;
  // Haki
  updateHaki: (name: HakiSkill['name'], patch: Partial<HakiSkill>) => void;
  // Islands
  unlockIsland: (name: string) => void;
  setCurrentIsland: (name: string) => void;
  updateIslands: (updatedIslands: Island[]) => void;
  updateIslandBossProgress: (islandName: string, progressDelta: number) => void;
  // Logbook
  addLogEntry: (e: Omit<LogEntry, 'id'>) => void;
  updateLogEntry: (id: string, patch: Partial<LogEntry>) => void;
  deleteLogEntry: (id: string) => void;
  // Toast
  dismissToast: () => void;
  // Goals
  updateGoals: (nextGoals: Goal[]) => void;
  // Habits
  updateHabits: (nextHabits: Habit[]) => void;
  // Visions
  updateVisions: (nextVisions: LifeVision[]) => void;
}

type Store = StoreState & StoreActions;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // --- Initialize state from StorageService ---
  const [player, setPlayerState] = useState<PlayerProfile>(getInitialPlayer);
  const [missions, setMissionsState] = useState<Mission[]>(() => StorageService.get('lrpg_missions', INITIAL_MISSIONS));
  const [bosses, setBossesState] = useState<WeeklyBoss[]>(() => StorageService.get('lrpg_bosses', WEEKLY_BOSSES));
  const [islands, setIslandsState] = useState<Island[]>(() => StorageService.get('lrpg_islands', ALL_ISLANDS));
  const [logEntries, setLogEntriesState] = useState<LogEntry[]>(() => StorageService.get('lrpg_log', []));
  const [goals, setGoalsState] = useState<Goal[]>(() => StorageService.get('lrpg_goals', INITIAL_GOALS));
  const [habits, setHabitsState] = useState<Habit[]>(() => StorageService.get('lrpg_habits', INITIAL_HABITS));
  const [visions, setVisionsState] = useState<LifeVision[]>(() => StorageService.get('lrpg_visions', INITIAL_VISIONS));
  const [toast, setToast] = useState<ToastState | null>(null);

  // Helper to compile complete AppState
  const getAppState = useCallback((): AppState => ({
    player,
    missions,
    bosses,
    islands,
    logEntries,
    goals,
    habits,
    visions,
  }), [player, missions, bosses, islands, logEntries, goals, habits, visions]);

  // Synchronizers that update state and write to StorageService
  const setPlayer = useCallback((val: PlayerProfile | ((prev: PlayerProfile) => PlayerProfile)) => {
    setPlayerState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_player_profile', next);
      return next;
    });
  }, []);

  const setMissions = useCallback((val: Mission[] | ((prev: Mission[]) => Mission[])) => {
    setMissionsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_missions', next);
      return next;
    });
  }, []);

  const setBosses = useCallback((val: WeeklyBoss[] | ((prev: WeeklyBoss[]) => WeeklyBoss[])) => {
    setBossesState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_bosses', next);
      return next;
    });
  }, []);

  const setIslands = useCallback((val: Island[] | ((prev: Island[]) => Island[])) => {
    setIslandsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_islands', next);
      return next;
    });
  }, []);

  const setLogEntries = useCallback((val: LogEntry[] | ((prev: LogEntry[]) => LogEntry[])) => {
    setLogEntriesState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_log', next);
      return next;
    });
  }, []);

  const setGoals = useCallback((val: Goal[] | ((prev: Goal[]) => Goal[])) => {
    setGoalsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_goals', next);
      return next;
    });
  }, []);

  const updateGoals = useCallback((nextGoals: Goal[]) => {
    setGoals(nextGoals);
  }, [setGoals]);

  const setHabits = useCallback((val: Habit[] | ((prev: Habit[]) => Habit[])) => {
    setHabitsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_habits', next);
      return next;
    });
  }, []);

  const updateHabits = useCallback((nextHabits: Habit[]) => {
    setHabits(nextHabits);
  }, [setHabits]);

  const setVisions = useCallback((val: LifeVision[] | ((prev: LifeVision[]) => LifeVision[])) => {
    setVisionsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      StorageService.set('lrpg_visions', next);
      return next;
    });
  }, []);

  const updateVisions = useCallback((nextVisions: LifeVision[]) => {
    setVisions(nextVisions);
  }, [setVisions]);

  // --- Run repeatable resets on mount ---
  useEffect(() => {
    const lastCheckedISO = StorageService.get<string | undefined>('lrpg_last_reset_checked', undefined);
    const checkResult = TaskEngine.checkAndResetRepeatable(missions, lastCheckedISO);

    if (checkResult.resetPerformed) {
      setMissions(checkResult.missions);
      console.log('[StoreProvider] Executed daily/weekly/monthly task repeat resets.');
    }
    StorageService.set('lrpg_last_reset_checked', checkResult.nextCheckedISO);
  }, [missions, setMissions]);

  // --- Actions ---

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Player / Captain
  const updateCaptain = useCallback((patch: Partial<CaptainProfile>) => {
    setPlayer(prev => ({
      ...prev,
      ...patch,
      stats: { ...prev.stats, ...patch.stats }
    } as PlayerProfile));
  }, [setPlayer]);

  const setProfilePhoto = useCallback((photo: string | null) => {
    setPlayer(prev => ({ ...prev, profilePhoto: photo }));
  }, [setPlayer]);

  // Missions CRUD
  const addMission = useCallback((m: Omit<Mission, 'id' | 'completed'>) => {
    if (!TaskEngine.validate(m)) return;
    const newMission: Mission = {
      ...m,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const nextMissions = [...missions, newMission];
    
    const nextState = EventPipeline.handleTaskCrud(getAppState(), nextMissions);
    setMissions(nextState.missions);
    setPlayer(nextState.player);
    setGoals(nextState.goals);
  }, [missions, getAppState, setMissions, setPlayer, setGoals]);

  const updateMission = useCallback((id: string, patch: Partial<Mission>) => {
    const nextMissions = missions.map(m => String(m.id) === String(id) ? { ...m, ...patch } : m);
    const nextState = EventPipeline.handleTaskCrud(getAppState(), nextMissions);
    setMissions(nextState.missions);
    setPlayer(nextState.player);
    setGoals(nextState.goals);
  }, [missions, getAppState, setMissions, setPlayer, setGoals]);

  const deleteMission = useCallback((id: string) => {
    const nextMissions = missions.filter(m => String(m.id) !== String(id));
    const nextState = EventPipeline.handleTaskCrud(getAppState(), nextMissions);
    setMissions(nextState.missions);
    setPlayer(nextState.player);
    setGoals(nextState.goals);
  }, [missions, getAppState, setMissions, setPlayer, setGoals]);

  const toggleMission = useCallback((id: string) => {
    const result = EventPipeline.handleTaskToggle(getAppState(), id);

    // Sync core states
    setMissions(result.state.missions);
    setPlayer(result.state.player);
    setIslands(result.state.islands);
    setGoals(result.state.goals);

    // ── Phase 10: Update Habit Chain ──────────────────────────────────────────
    const toggledMission = result.state.missions.find(m => m.id === id);
    if (toggledMission?.repeat === 'Daily') {
      setHabits(prevHabits => {
        // Sync with current mission list first (add/remove as needed)
        let synced = HabitEngine.syncHabitsWithMissions(prevHabits, result.state.missions);
        // Update the specific habit
        const completedToday = toggledMission.completed;
        synced = synced.map(h =>
          h.missionId === id ? HabitEngine.updateHabit(h, completedToday) : h
        );
        // Check if all daily tasks are done → grant streak shield
        synced = HabitEngine.applyShieldIfEarned(synced, result.state.missions);
        return synced;
      });

      // Apply streak multiplier bonus XP
      const currentHabit = habits.find(h => h.missionId === id);
      if (currentHabit && toggledMission.completed) {
        const tier = HabitEngine.getStreakTier(currentHabit.chainLength);
        if (tier.multiplier > 1.0) {
          setToast({
            title: `⚡ ${tier.title} Bonus!`,
            message: `×${tier.multiplier} XP multiplier active — ${currentHabit.chainLength} day chain!`,
            visible: true,
          });
        }
      }
    }
    // ─────────────────────────────────────────────────────────────────────────

    // Toast triggers
    if (result.newlyUnlockedIslandName) {
      setToast({
        title: '🏝 New Island Reached',
        message: result.newlyUnlockedIslandName,
        visible: true,
      });
    }

    if (result.newCollectibleUnlocks.length > 0) {
      setToast({
        title: '🏆 Achievement Unlocked!',
        message: result.newCollectibleUnlocks.join(', '),
        visible: true,
      });
    }

    if (result.newSagaCompletedName) {
      setToast({
        title: '⛵ Saga Conquered!',
        message: `${result.newSagaCompletedName} has been completely conquered!`,
        visible: true,
      });
    }

    if (result.newlyCompletedBossMilestone) {
      setToast({
        title: '⚔ Goal Boss Defeated!',
        message: `Milestone "${result.newlyCompletedBossMilestone.name}" completed! Claimed: ${result.newlyCompletedBossMilestone.rewardName}`,
        visible: true,
      });
    }
  }, [getAppState, setMissions, setPlayer, setIslands, setGoals, setHabits, habits]);

  // Bosses CRUD
  const addBoss = useCallback((b: Omit<WeeklyBoss, 'id'>) => {
    setBosses(prev => [...prev, { ...b, id: crypto.randomUUID() }]);
  }, [setBosses]);

  const updateBoss = useCallback((id: string, patch: Partial<WeeklyBoss>) => {
    setBosses(prev => prev.map(b => String(b.id) === String(id) ? { ...b, ...patch } : b));
  }, [setBosses]);

  const deleteBoss = useCallback((id: string) => {
    setBosses(prev => prev.filter(b => String(b.id) !== String(id)));
  }, [setBosses]);

  // Haki
  const updateHaki = useCallback((name: HakiSkill['name'], patch: Partial<HakiSkill>) => {
    setPlayer(prev => ({
      ...prev,
      haki: prev.haki.map(h => h.name === name ? { ...h, ...patch } : h)
    }));
  }, [setPlayer]);

  // Islands
  const unlockIsland = useCallback((name: string) => {
    setIslands(prev => prev.map(i => i.name === name ? { ...i, unlocked: true } : i));
  }, [setIslands]);

  const setCurrentIsland = useCallback((name: string) => {
    setIslands(prev => prev.map(i => ({ ...i, isCurrent: i.name === name })));
    const target = islands.find(i => i.name === name);
    if (target) {
      setPlayer(prev => ({ ...prev, currentIsland: target.name }));
    }
  }, [islands, setIslands, setPlayer]);

  const updateIslands = useCallback((updatedIslands: Island[]) => {
    setIslands(updatedIslands);
    const journeyResult = JourneyService.evaluateProgression(updatedIslands, player);
    setIslands(journeyResult.islands);
    if (journeyResult.newlyReachedIslandName) {
      setPlayer(prev => ({ ...prev, currentIsland: journeyResult.newlyReachedIslandName || prev.currentIsland }));
    }
  }, [player, setIslands, setPlayer]);

  const updateIslandBossProgress = useCallback((islandName: string, progressDelta: number) => {
    setIslands(prevIslands => {
      const updated = prevIslands.map(is => {
        if (is.name === islandName) {
          const nextBoss = BossBattleService.updateProgress(is.bossBattle, progressDelta);
          return { ...is, bossBattle: nextBoss };
        }
        return is;
      });

      const journeyResult = JourneyService.evaluateProgression(updated, player);
      
      if (journeyResult.newlyReachedIslandName) {
        setPlayer(prev => ({ ...prev, currentIsland: journeyResult.newlyReachedIslandName || prev.currentIsland }));
        setToast({
          title: '🏝 New Island Reached',
          message: journeyResult.newlyReachedIslandName,
          visible: true,
        });
      }

      const rewardResult = RewardService.evaluateAll(
        { ...player, currentIsland: journeyResult.newlyReachedIslandName || player.currentIsland },
        journeyResult.islands
      );
      setPlayer(rewardResult.player);

      return journeyResult.islands;
    });
  }, [player, setIslands, setPlayer]);

  // Logbook CRUD
  const addLogEntry = useCallback((e: Omit<LogEntry, 'id'>) => {
    setLogEntries(prev => [{ ...e, id: crypto.randomUUID() }, ...prev]);
  }, [setLogEntries]);

  const updateLogEntry = useCallback((id: string, patch: Partial<LogEntry>) => {
    setLogEntries(prev => prev.map(e => String(e.id) === String(id) ? { ...e, ...patch } : e));
  }, [setLogEntries]);

  const deleteLogEntry = useCallback((id: string) => {
    setLogEntries(prev => prev.filter(e => String(e.id) !== String(id)));
  }, [setLogEntries]);

  // Backward compatible values exposed
  const value: Store = {
    player,
    captain: player, // Backwards compatibility for components destructuring "captain"
    profilePhoto: player.profilePhoto, // Backwards compatibility for components destructuring "profilePhoto"
    missions,
    haki: player.haki,
    bosses,
    islands,
    devilFruits: player.collections.devilFruits,
    weapons: player.collections.weapons,
    achievements: player.collections.achievements,
    logEntries,
    toast,
    goals,
    habits,
    visions,
    updateCaptain,
    setProfilePhoto,
    addMission,
    updateMission,
    deleteMission,
    toggleMission,
    addBoss,
    updateBoss,
    deleteBoss,
    updateHaki,
    unlockIsland,
    setCurrentIsland,
    updateIslands,
    updateIslandBossProgress,
    addLogEntry,
    updateLogEntry,
    deleteLogEntry,
    dismissToast,
    updateGoals,
    updateHabits,
    updateVisions,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
