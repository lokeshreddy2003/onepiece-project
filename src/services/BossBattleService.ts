import type { IslandBoss } from '@/types';

export class BossBattleService {
  /**
   * Increments or decrements the progress on an island's custom boss battle.
   * Automatically handles completion conditions.
   */
  static updateProgress(boss: IslandBoss, progressDelta: number): IslandBoss {
    const nextProgress = Math.min(boss.targetValue, Math.max(0, boss.currentProgress + progressDelta));
    const completed = nextProgress >= boss.targetValue;
    return {
      ...boss,
      currentProgress: nextProgress,
      completed,
    };
  }

  /**
   * Overwrites the exact progress count of an island's custom boss battle.
   */
  static setProgress(boss: IslandBoss, progressValue: number): IslandBoss {
    const nextProgress = Math.min(boss.targetValue, Math.max(0, progressValue));
    const completed = nextProgress >= boss.targetValue;
    return {
      ...boss,
      currentProgress: nextProgress,
      completed,
    };
  }
}
