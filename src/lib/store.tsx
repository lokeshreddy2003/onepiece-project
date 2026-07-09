'use client';
import React, { createContext, useContext, useCallback, useState, useEffect, useMemo } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';
import { PlayerRepository } from '@/repositories/PlayerRepository';
import { SettingsRepository } from '@/repositories/SettingsRepository';
import { TaskRepository } from '@/repositories/TaskRepository';
import { GoalRepository } from '@/repositories/GoalRepository';
import { JourneyRepository } from '@/repositories/JourneyRepository';
import { TimelineRepository } from '@/repositories/TimelineRepository';
import { CollectionRepository } from '@/repositories/CollectionRepository';
import { RewardRepository } from '@/repositories/RewardRepository';
import { StorageMigrationService } from '@/services/StorageMigrationService';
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
  return {
    name: INITIAL_CAPTAIN.name,
    title: INITIAL_CAPTAIN.title,
    crewName: INITIAL_CAPTAIN.crewName || 'Straw Hat Crew',
    level: INITIAL_CAPTAIN.level,
    totalXP: INITIAL_CAPTAIN.totalXP,
    nextLevelXP: INITIAL_CAPTAIN.nextLevelXP,
    cumulativeXP: INITIAL_CAPTAIN.cumulativeXP,
    bounty: INITIAL_CAPTAIN.bounty,
    currentIsland: INITIAL_CAPTAIN.currentIsland,
    streak: INITIAL_CAPTAIN.streak,
    nextGoal: INITIAL_CAPTAIN.nextGoal,
    haki: INITIAL_HAKI,
    reputation: {
      observationRate: 33,
      armamentRate: 33,
      conquerorRate: 34,
      dominantStyle: 'Balanced Explorer'
    },
    stats: INITIAL_CAPTAIN.stats || {
      tasksCreated: 0,
      tasksCompleted: 0,
      completionRate: 0,
      currentStreak: INITIAL_CAPTAIN.streak,
      longestStreak: INITIAL_CAPTAIN.streak,
      averageDailyXP: 0
    },
    collections: {
      devilFruits: DEVIL_FRUITS,
      weapons: LEGENDARY_WEAPONS,
      achievements: INITIAL_ACHIEVEMENTS,
      unlockedTitles: [INITIAL_CAPTAIN.title]
    },
    settings: {
      themeMode: 'dark',
      emailAlerts: true,
      pushAlerts: false,
      dailyBriefingEnabled: true
    },
    profilePhoto: null,
    chronicle: [],
    sagas: INITIAL_SAGAS,
    pirateKingWeights: DEFAULT_PIRATE_KING_WEIGHTS,
    crewRank: 'Super Rookie',
    unlockedShips: ['Going Merry'],
    activeShip: 'Going Merry'
  };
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
  user: User | null;
  authLoading: boolean;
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
  // Auth
  logout: () => Promise<void>;
}

type Store = StoreState & StoreActions;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // --- Repositories Initialization ---
  const repos = useMemo(() => {
    const supabase = createClient();
    return {
      player: new PlayerRepository(supabase),
      settings: new SettingsRepository(supabase),
      task: new TaskRepository(supabase),
      goal: new GoalRepository(supabase),
      journey: new JourneyRepository(supabase),
      timeline: new TimelineRepository(supabase),
      collection: new CollectionRepository(supabase),
      reward: new RewardRepository(supabase)
    };
  }, []);

  // --- Initialize state from default catalog models ---
  const [player, setPlayerState] = useState<PlayerProfile>(getInitialPlayer);
  const [missions, setMissionsState] = useState<Mission[]>(INITIAL_MISSIONS);
  const [bosses, setBossesState] = useState<WeeklyBoss[]>(WEEKLY_BOSSES);
  const [islands, setIslandsState] = useState<Island[]>(ALL_ISLANDS);
  const [logEntries, setLogEntriesState] = useState<LogEntry[]>([]);
  const [goals, setGoalsState] = useState<Goal[]>(INITIAL_GOALS);
  const [habits, setHabitsState] = useState<Habit[]>(INITIAL_HABITS);
  const [visions, setVisionsState] = useState<LifeVision[]>(INITIAL_VISIONS);
  const [toast, setToast] = useState<ToastState | null>(null);
  
  // Auth states
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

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
  // Synchronizers that update state and write to Supabase via Repositories
  const setPlayer = useCallback((val: PlayerProfile | ((prev: PlayerProfile) => PlayerProfile)) => {
    setPlayerState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      
      // If authenticated, sync update back to Supabase (non-blocking)
      if (user) {
        Promise.all([
          repos.player.updateProfile(user.id, {
            name: next.name,
            active_title: next.title,
            crew_name: next.crewName,
            level: next.level,
            total_xp: next.totalXP,
            next_level_xp: next.nextLevelXP,
            cumulative_xp: next.cumulativeXP,
            bounty: next.bounty,
            streak: next.streak,
            next_goal: next.nextGoal,
            crew_rank: next.crewRank,
            active_ship: next.activeShip,
            profile_photo: next.profilePhoto,
          }),
          repos.settings.updateSettings(user.id, {
            theme_mode: next.settings?.themeMode || 'dark',
            email_alerts: next.settings?.emailAlerts ?? true,
            push_alerts: next.settings?.pushAlerts ?? false,
            daily_briefing_enabled: next.settings?.dailyBriefingEnabled ?? true,
            last_briefing_shown_date: next.settings?.lastBriefingShownDate || null,
          })
        ]).catch(console.error);
      }

      return next;
    });
  }, [user, repos]);

  const setMissions = useCallback((val: Mission[] | ((prev: Mission[]) => Mission[])) => {
    setMissionsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      if (user) {
        Promise.all(next.map(async mission => {
          try {
            await repos.task.updateMission(user.id, mission.id, mission);
          } catch {
            await repos.task.addMission(user.id, mission);
          }
        })).catch(console.error);
      }
      return next;
    });
  }, [user, repos]);

  const setBosses = useCallback((val: WeeklyBoss[] | ((prev: WeeklyBoss[]) => WeeklyBoss[])) => {
    setBossesState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      if (user) {
        Promise.all(next.map(async boss => {
          try {
            await repos.journey.updateWeeklyBoss(user.id, boss.id, boss);
          } catch {
            await repos.journey.addWeeklyBoss(user.id, boss);
          }
        })).catch(console.error);
      }
      return next;
    });
  }, [user, repos]);

  const setIslands = useCallback((val: Island[] | ((prev: Island[]) => Island[])) => {
    setIslandsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      if (user) {
        Promise.all(next.map(async island => {
          if (island.unlocked) {
            await repos.journey.unlockIsland(user.id, island.name);
            await repos.journey.updateIslandProgress(user.id, island.name, {
              is_current: island.isCurrent,
              completed: island.completed,
              boss_current_progress: island.bossBattle?.currentProgress || 0,
              boss_completed: island.bossBattle?.completed || false
            });
          }
        })).catch(console.error);
      }
      return next;
    });
  }, [user, repos]);

  const setLogEntries = useCallback((val: LogEntry[] | ((prev: LogEntry[]) => LogEntry[])) => {
    setLogEntriesState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      if (user) {
        Promise.all(next.map(async entry => {
          try {
            await repos.player.updateLog(user.id, entry.id, entry);
          } catch {
            await repos.player.addLog(user.id, entry);
          }
        })).catch(console.error);
      }
      return next;
    });
  }, [user, repos]);

  const setGoals = useCallback((val: Goal[] | ((prev: Goal[]) => Goal[])) => {
    setGoalsState(prev => {
      const next = val instanceof Function ? val(prev) : val;
      if (user) {
        Promise.all(next.map(async goal => {
          try {
            await repos.goal.updateGoal(user.id, goal.id, goal);
          } catch {
            await repos.goal.addGoal(user.id, goal);
          }
          await Promise.all((goal.milestones || []).map(async milestone => {
            try {
              await repos.goal.updateMilestone(milestone.id, milestone);
            } catch {
              await repos.goal.addMilestone(milestone);
            }
          }));
        })).catch(console.error);
      }
      return next;
    });
  }, [user, repos]);

  const setHabits = useCallback((val: Habit[] | ((prev: Habit[]) => Habit[])) => {
    setHabitsState(prev => {
      return val instanceof Function ? val(prev) : val;
    });
  }, []);

  const setVisions = useCallback((val: LifeVision[] | ((prev: LifeVision[]) => LifeVision[])) => {
    setVisionsState(prev => {
      return val instanceof Function ? val(prev) : val;
    });
  }, []);

  const updateGoals = useCallback((nextGoals: Goal[]) => {
    setGoals(nextGoals);
    if (user) {
      Promise.all(nextGoals.map(async goal => {
        try {
          await repos.goal.updateGoal(user.id, goal.id, goal);
        } catch {
          await repos.goal.addGoal(user.id, goal);
        }
        await Promise.all((goal.milestones || []).map(async milestone => {
          try {
            await repos.goal.updateMilestone(milestone.id, milestone);
          } catch {
            await repos.goal.addMilestone(milestone);
          }
        }));
      })).catch(console.error);
    }
  }, [user, repos, setGoals]);

  const updateHabits = useCallback((nextHabits: Habit[]) => {
    setHabits(nextHabits);
    if (user) {
      Promise.all(nextHabits.map(async habit => {
        try {
          await repos.task.updateHabit(user.id, habit.id, habit);
        } catch {
          await repos.task.addHabit(user.id, habit);
        }
      })).catch(console.error);
    }
  }, [user, repos, setHabits]);

  const updateVisions = useCallback((nextVisions: LifeVision[]) => {
    setVisions(nextVisions);
    if (user) {
      Promise.all(nextVisions.map(async vision => {
        try {
          await repos.goal.updateVision(user.id, vision.id, vision);
        } catch {
          await repos.goal.addVision(user.id, vision);
        }
      })).catch(console.error);
    }
  }, [user, repos, setVisions]);

  // ─── SUPABASE AUTHENTICATION SYSTEM ──────────────────────────────────────────

  useEffect(() => {
    const supabase = createClient();

    const fetchProfile = async (userId: string) => {
      try {
        const migrationResult = await StorageMigrationService.checkAndMigrate(userId, repos);
        if (migrationResult && migrationResult.performed) {
          const totalCount = 
            migrationResult.missionsMigrated + 
            migrationResult.goalsMigrated + 
            migrationResult.visionsMigrated + 
            migrationResult.bossesMigrated + 
            migrationResult.logsMigrated + 
            migrationResult.habitsMigrated + 
            migrationResult.unlocksMigrated;
          
          setToast({
            title: '⛵ Sailing to the Cloud!',
            message: `Successfully migrated ${totalCount} entries (Missions: ${migrationResult.missionsMigrated}, Goals: ${migrationResult.goalsMigrated}, Logs: ${migrationResult.logsMigrated}) to your remote crew ledger.`,
            visible: true
          });
        }

        const [
          profileData,
          settingsData,
          hakiSkillsData,
          missionsData,
          goalsData,
          visionsData,
          islandsCatalogData,
          islandProgressData,
          weeklyBossesData,
          collectiblesCatalogData,
          playerUnlocksData,
          logEntriesData,
          chronicleData,
          habitsData
        ] = await Promise.all([
          repos.player.fetchProfile(userId),
          repos.settings.fetchSettings(userId),
          repos.player.fetchHakiSkills(userId),
          repos.task.fetchMissions(userId),
          repos.goal.fetchGoals(userId),
          repos.goal.fetchVisions(userId),
          repos.timeline.fetchIslandsCatalog(),
          repos.journey.fetchJourneyProgress(userId),
          repos.journey.fetchWeeklyBosses(userId),
          repos.collection.fetchCollectiblesCatalog(),
          repos.collection.fetchPlayerUnlocks(userId),
          repos.player.fetchLogs(userId),
          repos.player.fetchChronicle(userId),
          repos.task.fetchHabits(userId)
        ]);

        if (profileData) {
          // 1. Merge Islands Progress
          const mergedIslands = islandsCatalogData.map(island => {
            const progress = islandProgressData.find((ip: any) => ip.island_id === island.name || ip.island_id === island.xpRequirement.toString());
            // Fallback match by name
            const progressMatch = progress || islandProgressData.find((ip: any) => ip.island_id === island.name);
            return {
              ...island,
              unlocked: progressMatch ? progressMatch.unlocked : (island.name === 'Foosha Village'),
              isCurrent: progressMatch ? progressMatch.is_current : (island.name === 'Foosha Village'),
              completed: progressMatch ? progressMatch.completed : false,
              bossBattle: {
                ...island.bossBattle,
                currentProgress: progressMatch ? progressMatch.boss_current_progress : 0,
                completed: progressMatch ? progressMatch.boss_completed : false
              }
            };
          });

          // 2. Merge Collectibles Treasury
          const unlockedIds = new Set(playerUnlocksData.map((u: any) => u.collectible_id));
          
          const devilFruits = collectiblesCatalogData
            .filter((c: any) => c.type === 'Devil Fruit')
            .map((c: any) => ({
              name: c.name,
              japaneseName: c.japanese_name || '',
              unlockCondition: c.unlock_condition,
              locked: !unlockedIds.has(c.id),
              description: c.description,
              category: c.category as any,
              obtainedDate: playerUnlocksData.find((u: any) => u.collectible_id === c.id)?.obtained_date
            }));

          const weapons = collectiblesCatalogData
            .filter((c: any) => c.type === 'Weapon')
            .map((c: any) => ({
              name: c.name,
              rarity: c.rarity as any,
              unlockCondition: c.unlock_condition,
              locked: !unlockedIds.has(c.id),
              type: c.category || 'Sword',
              obtainedDate: playerUnlocksData.find((u: any) => u.collectible_id === c.id)?.obtained_date,
              description: c.description
            }));

          const achievements = collectiblesCatalogData
            .filter((c: any) => c.type === 'Achievement')
            .map((c: any) => ({
              id: c.id,
              title: c.name,
              description: c.description,
              badge: c.default_icon,
              progress: unlockedIds.has(c.id) ? 100 : 0,
              unlocked: unlockedIds.has(c.id),
              category: c.category as any
            }));

          const unlockedTitles = collectiblesCatalogData
            .filter((c: any) => c.type === 'Title' && unlockedIds.has(c.id))
            .map((c: any) => ({
              name: c.name,
              description: c.description,
              unlockCondition: c.unlock_condition,
              unlockRule: c.unlock_condition,
              obtainedDate: playerUnlocksData.find((u: any) => u.collectible_id === c.id)?.obtained_date || new Date().toISOString().split('T')[0],
              locked: false
            }));

          // 3. Compile Player Profile
          const compiledPlayer: PlayerProfile = {
            name: profileData.name,
            level: profileData.level || 1,
            totalXP: profileData.total_xp || 0,
            nextLevelXP: profileData.next_level_xp || 1000,
            cumulativeXP: profileData.cumulative_xp || 0,
            bounty: Number(profileData.bounty || 0),
            currentIsland: profileData.current_island_id || 'Foosha Village',
            streak: profileData.streak || 0,
            title: profileData.active_title || 'Rookie',
            nextGoal: profileData.next_goal || 'Reach the Grand Line',
            crewName: profileData.crew_name || 'Straw Hat Crew',
            crewRank: profileData.crew_rank || 'Rookie',
            activeShip: profileData.active_ship || 'Going Merry',
            profilePhoto: profileData.profile_photo,
            settings: {
              themeMode: settingsData?.theme_mode || 'dark',
              emailAlerts: settingsData?.email_alerts ?? true,
              pushAlerts: settingsData?.push_alerts ?? false,
              dailyBriefingEnabled: settingsData?.daily_briefing_enabled ?? true,
              lastBriefingShownDate: settingsData?.last_briefing_shown_date || undefined
            },
            haki: (hakiSkillsData || []).map((h: any) => ({
              name: h.name as any,
              level: h.level,
              currentXP: h.current_xp,
              nextLevelXP: h.next_level_xp,
              description: h.description || '',
              currentTitle: h.current_title || '',
              nextTitle: h.next_title || ''
            })),
            reputation: {
              observationRate: 33,
              armamentRate: 33,
              conquerorRate: 34,
              dominantStyle: 'Balanced Explorer'
            },
            stats: {
              tasksCreated: missionsData.length,
              tasksCompleted: missionsData.filter(m => m.completed).length,
              completionRate: missionsData.length > 0 ? Math.round((missionsData.filter(m => m.completed).length / missionsData.length) * 100) : 0,
              currentStreak: profileData.streak || 0,
              longestStreak: profileData.streak || 0,
              averageDailyXP: 0
            },
            collections: {
              devilFruits,
              weapons,
              achievements,
              unlockedTitles
            },
            sagas: INITIAL_SAGAS,
            pirateKingWeights: DEFAULT_PIRATE_KING_WEIGHTS,
            unlockedShips: ['Going Merry'],
            chronicle: chronicleData
          };

          setPlayerState(compiledPlayer);
          setMissionsState(missionsData);
          setGoalsState(goalsData);
          setVisionsState(visionsData);
          setIslandsState(mergedIslands);
          setBossesState(weeklyBossesData.length > 0 ? weeklyBossesData : WEEKLY_BOSSES);
          setLogEntriesState(logEntriesData);
          setHabitsState(habitsData);
        }
      } catch (err) {
        console.error('[Store] Failed to load client data package:', err);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id).finally(() => setAuthLoading(false));
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id).finally(() => setAuthLoading(false));
      } else {
        setUser(null);
        setAuthLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = '/login';
  }, []);


  // --- Run repeatable resets on mount ---
  useEffect(() => {
    const lastCheckedISO = player.settings?.lastBriefingShownDate;
    const checkResult = TaskEngine.checkAndResetRepeatable(missions, lastCheckedISO);

    if (checkResult.resetPerformed) {
      setMissions(checkResult.missions);
      if (user) {
        repos.settings.updateSettings(user.id, { last_briefing_shown_date: checkResult.nextCheckedISO }).catch(console.error);
      }
      console.log('[StoreProvider] Executed daily/weekly/monthly task repeat resets.');
    }
  }, [missions, setMissions, player.settings, user, repos]);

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
    if (user) {
      repos.task.deleteMission(user.id, id).catch(console.error);
    }
  }, [missions, getAppState, setMissions, setPlayer, setGoals, user, repos]);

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
    if (user) {
      repos.journey.deleteWeeklyBoss(user.id, id).catch(console.error);
    }
  }, [setBosses, user, repos]);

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
    if (user) {
      repos.player.deleteLog(user.id, id).catch(console.error);
    }
  }, [setLogEntries, user, repos]);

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
    user,
    authLoading,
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
    logout,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
