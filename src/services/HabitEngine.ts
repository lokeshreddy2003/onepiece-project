import type { Habit, StreakTier, Mission } from '@/types';

// ─── Streak Tier Table ────────────────────────────────────────────────────────

export const STREAK_TIERS: StreakTier[] = [
  { minDays: 0,  maxDays: 6,  multiplier: 1.0,  title: 'Setting Sail',        color: '#a0a0b0' },
  { minDays: 7,  maxDays: 13, multiplier: 1.25, title: 'Open Waters',          color: '#4ade80' },
  { minDays: 14, maxDays: 29, multiplier: 1.5,  title: 'Grand Line Sailor',    color: '#38bdf8' },
  { minDays: 30, maxDays: 59, multiplier: 2.0,  title: 'New World Navigator',  color: '#a78bfa' },
  { minDays: 60, maxDays: null, multiplier: 3.0, title: "Conqueror's Will",    color: '#f59e0b' },
];

// ─── Core HabitEngine ─────────────────────────────────────────────────────────

export class HabitEngine {

  /**
   * Return the today ISO date string (YYYY-MM-DD).
   */
  static todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Return yesterday's ISO date string (YYYY-MM-DD).
   */
  static yesterdayISO(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }

  /**
   * Get the current streak tier based on chain length.
   */
  static getStreakTier(chainLength: number): StreakTier {
    for (let i = STREAK_TIERS.length - 1; i >= 0; i--) {
      if (chainLength >= STREAK_TIERS[i].minDays) return STREAK_TIERS[i];
    }
    return STREAK_TIERS[0];
  }

  /**
   * Return the XP multiplier for a given chain length.
   */
  static getStreakMultiplier(chainLength: number): number {
    return this.getStreakTier(chainLength).multiplier;
  }

  /**
   * Apply streak multiplier to a base XP value.
   */
  static applyMultiplier(baseXP: number, chainLength: number): number {
    const multiplier = this.getStreakMultiplier(chainLength);
    return Math.round(baseXP * multiplier);
  }

  /**
   * Update a habit after a mission is toggled.
   * - completedToday=true  → extend chain or start new one
   * - completedToday=false → reverse the completion (undo)
   */
  static updateHabit(habit: Habit, completedToday: boolean): Habit {
    const today = this.todayISO();
    const yesterday = this.yesterdayISO();

    if (completedToday) {
      // Already logged today — no-op
      if (habit.lastCompletedDate === today) return habit;

      let newChain = 1;
      if (habit.lastCompletedDate === yesterday) {
        // Consecutive — extend chain
        newChain = habit.chainLength + 1;
      } else if (habit.lastCompletedDate && habit.lastCompletedDate < yesterday) {
        // Gap detected — check if shield can cover yesterday's miss
        const shieldCoversGap =
          habit.shieldActive &&
          habit.shieldUsedDate !== yesterday;
        if (shieldCoversGap) {
          // Consume the shield and extend chain
          newChain = habit.chainLength + 1;
          return {
            ...habit,
            chainLength: newChain,
            personalBest: Math.max(newChain, habit.personalBest),
            lastCompletedDate: today,
            shieldActive: false,
            shieldUsedDate: yesterday,
            totalCompletions: habit.totalCompletions + 1,
          };
        } else {
          // Chain broken — restart
          newChain = 1;
        }
      }

      return {
        ...habit,
        chainLength: newChain,
        personalBest: Math.max(newChain, habit.personalBest),
        lastCompletedDate: today,
        totalCompletions: habit.totalCompletions + 1,
      };
    } else {
      // Uncompleting today — reverse chain if it was completed today
      if (habit.lastCompletedDate !== today) return habit;
      const revertedChain = Math.max(0, habit.chainLength - 1);
      return {
        ...habit,
        chainLength: revertedChain,
        lastCompletedDate: revertedChain > 0 ? yesterday : undefined,
        totalCompletions: Math.max(0, habit.totalCompletions - 1),
      };
    }
  }

  /**
   * Check whether all daily habits were completed today and grant a shield
   * to each if so.
   */
  static applyShieldIfEarned(habits: Habit[], dailyMissions: Mission[]): Habit[] {
    const today = this.todayISO();
    const dailyIds = new Set(dailyMissions.filter(m => m.repeat === 'Daily').map(m => m.id));
    const dailyHabits = habits.filter(h => dailyIds.has(h.missionId));
    const allCompletedToday = dailyHabits.length > 0 &&
      dailyHabits.every(h => h.lastCompletedDate === today);

    if (!allCompletedToday) return habits;

    return habits.map(h => {
      if (!dailyIds.has(h.missionId)) return h;
      // Grant shield only if not already active
      if (h.shieldActive) return h;
      return { ...h, shieldActive: true };
    });
  }

  /**
   * Calculate the Will of D. Score (0–100) based on:
   * - Average chain completion rate across all habits
   * - Breadth bonus: habits covering multiple Haki types
   * - Personal best bonus
   */
  static calculateWillScore(habits: Habit[], playerStreak: number): number {
    if (habits.length === 0) return 0;

    const today = this.todayISO();

    // Recency factor: habits completed today
    const activeToday = habits.filter(h => h.lastCompletedDate === today).length;
    const recencyScore = (activeToday / habits.length) * 40;

    // Chain consistency: average chain / personal best ratio
    const consistencyScore = habits.reduce((sum, h) => {
      const best = h.personalBest || 1;
      return sum + Math.min(h.chainLength / best, 1);
    }, 0) / habits.length * 40;

    // Streak bonus: up to 20 points from player overall streak
    const streakScore = Math.min((playerStreak / 60) * 20, 20);

    return Math.round(recencyScore + consistencyScore + streakScore);
  }

  /**
   * Build initial habits from a set of daily missions.
   */
  static buildInitialHabits(missions: Mission[]): Habit[] {
    const today = this.todayISO();
    return missions
      .filter(m => m.repeat === 'Daily')
      .map(m => ({
        id: m.id,
        missionId: m.id,
        missionTitle: m.title,
        chainLength: 0,
        personalBest: 0,
        lastCompletedDate: undefined,
        shieldActive: false,
        shieldUsedDate: undefined,
        totalCompletions: 0,
        createdAt: today,
      }));
  }

  /**
   * Synchronise habit list with the current missions list.
   * - Adds new habits for daily missions not yet tracked.
   * - Removes habits for missions that no longer exist.
   */
  static syncHabitsWithMissions(habits: Habit[], missions: Mission[]): Habit[] {
    const dailyMissions = missions.filter(m => m.repeat === 'Daily');
    const existingIds = new Set(habits.map(h => h.missionId));
    const today = this.todayISO();

    // Add missing
    const toAdd: Habit[] = dailyMissions
      .filter(m => !existingIds.has(m.id))
      .map(m => ({
        id: m.id,
        missionId: m.id,
        missionTitle: m.title,
        chainLength: 0,
        personalBest: 0,
        lastCompletedDate: undefined,
        shieldActive: false,
        shieldUsedDate: undefined,
        totalCompletions: 0,
        createdAt: today,
      }));

    const missionIdSet = new Set(dailyMissions.map(m => m.id));

    // Remove stale, keep existing, add new
    return [
      ...habits.filter(h => missionIdSet.has(h.missionId)).map(h => ({
        ...h,
        missionTitle: missions.find(m => m.id === h.missionId)?.title ?? h.missionTitle,
      })),
      ...toAdd,
    ];
  }
}
