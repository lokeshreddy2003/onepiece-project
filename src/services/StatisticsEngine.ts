import type { CaptainStats, Mission, CaptainProfile, HakiSkill, HakiReputation } from '@/types';

export class StatisticsEngine {
  /**
   * Calculates the player's Haki reputation profile (growth style percentages)
   * dynamically based on current Haki levels.
   */
  static calculateReputation(haki: HakiSkill[]): HakiReputation {
    const obs = haki.find(h => h.name === 'Observation')?.level ?? 1;
    const arm = haki.find(h => h.name === 'Armament')?.level ?? 1;
    const conq = haki.find(h => h.name === 'Conqueror')?.level ?? 1;

    const total = obs + arm + conq;
    const observationRate = total > 0 ? Math.round((obs / total) * 100) : 33;
    const armamentRate = total > 0 ? Math.round((arm / total) * 100) : 33;
    const conquerorRate = total > 0 ? Math.round((conq / total) * 100) : 34;

    // Determine dominant style
    let dominantStyle = 'Balanced Explorer';
    if (observationRate > 42) dominantStyle = 'Observation Specialist';
    else if (armamentRate > 42) dominantStyle = 'Armament Specialist';
    else if (conquerorRate > 42) dominantStyle = 'Conqueror Specialist';

    return {
      observationRate,
      armamentRate,
      conquerorRate,
      dominantStyle,
    };
  }

  /**
   * Recalculates stats based on all tasks, overall level/XP, and Haki.
   * Runs automatically after every task completion, addition, edit, or deletion.
   */
  static recalculate(
    currentStats: CaptainStats | undefined,
    missions: Mission[],
    captain: CaptainProfile,
    haki: HakiSkill[]
  ): CaptainStats {
    const tasksCreated = missions.length;
    const tasksCompleted = missions.filter(m => m.completed).length;
    const completionRate = tasksCreated > 0 ? Math.round((tasksCompleted / tasksCreated) * 100) : 0;

    const currentStreak = captain.streak ?? 0;
    const prevLongest = currentStats?.longestStreak ?? 0;
    const longestStreak = Math.max(prevLongest, currentStreak);

    // Dynamic average daily XP estimation (simple moving average)
    let averageDailyXP = currentStats?.averageDailyXP ?? 0;
    if (averageDailyXP === 0 && captain.cumulativeXP > 0) {
      averageDailyXP = Math.round(captain.cumulativeXP / Math.max(1, currentStreak));
    }

    return {
      tasksCreated,
      tasksCompleted,
      completionRate,
      currentStreak,
      longestStreak,
      averageDailyXP,
      lastUpdated: new Date().toISOString(),
    };
  }
}
