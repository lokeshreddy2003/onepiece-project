import type { PlayerProfile, Island, PirateKingWeights } from '@/types';

export class PirateKingService {
  /**
   * Calculates the overall Pirate King Progression percentage dynamically.
   * Leverages custom weight factors configurable from the Captain's Command Room.
   */
  static calculateProgress(
    player: PlayerProfile,
    islands: Island[],
    weights: PirateKingWeights
  ): number {
    if (!weights) return 0;

    // 1. Level progress (Capped at level 100)
    const levelFactor = Math.min(100, (player.level / 100) * 100);

    // 2. Journey progress (Stops completed / total stops)
    const totalIslands = islands.length || 1;
    const completedIslands = islands.filter(i => i.completed).length;
    const journeyFactor = (completedIslands / totalIslands) * 100;

    // 3. Haki mastery (Average Haki level vs max 20 target)
    const hakiList = player.haki || [];
    const totalHakiLevel = hakiList.reduce((sum, h) => sum + h.level, 0);
    const averageHaki = hakiList.length > 0 ? totalHakiLevel / hakiList.length : 0;
    const hakiFactor = Math.min(100, (averageHaki / 20) * 100);

    // 4. Collections unlocked ratio
    const cols = player.collections;
    const fruitsCount = cols.devilFruits.length || 1;
    const unlockedFruits = cols.devilFruits.filter(f => !f.locked).length;
    const fruitsRatio = unlockedFruits / fruitsCount;

    const weaponsCount = cols.weapons.length || 1;
    const unlockedWeapons = cols.weapons.filter(w => !w.locked).length;
    const weaponsRatio = unlockedWeapons / weaponsCount;

    const collectionsFactor = ((fruitsRatio + weaponsRatio) / 2) * 100;

    // 5. Achievements unlocked ratio
    const achievementsCount = cols.achievements.length || 1;
    const unlockedAchievements = cols.achievements.filter(a => a.unlocked).length;
    const achievementsFactor = (unlockedAchievements / achievementsCount) * 100;

    // 6. Boss battles completed factor (Capped at 15 weekly bosses)
    const completedBosses = player.stats.tasksCompleted; // custom fallback representation
    const bossesFactor = Math.min(100, (completedBosses / 50) * 100); // 50 total tasks completed target

    // 7. Longest streak factor (Targeting 30 days)
    const streak = player.stats.longestStreak || player.streak || 0;
    const streakFactor = Math.min(100, (streak / 30) * 100);

    // Multiply by configurable weights
    const totalWeight = 
      (weights.levelWeight || 0) +
      (weights.journeyWeight || 0) +
      (weights.hakiWeight || 0) +
      (weights.collectionsWeight || 0) +
      (weights.achievementsWeight || 0) +
      (weights.bossesWeight || 0) +
      (weights.streakWeight || 0);

    if (totalWeight === 0) return 0;

    const weightedScore = 
      (levelFactor * (weights.levelWeight || 0)) +
      (journeyFactor * (weights.journeyWeight || 0)) +
      (hakiFactor * (weights.hakiWeight || 0)) +
      (collectionsFactor * (weights.collectionsWeight || 0)) +
      (achievementsFactor * (weights.achievementsWeight || 0)) +
      (bossesFactor * (weights.bossesWeight || 0)) +
      (streakFactor * (weights.streakWeight || 0));

    return Math.round(weightedScore / totalWeight);
  }
}
