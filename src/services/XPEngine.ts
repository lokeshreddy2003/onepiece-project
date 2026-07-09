import { ConfigService } from './ConfigService';

/**
 * XP & Leveling Engine
 * Generates leveling progression mathematically using ConfigService settings.
 * Supports indefinite progression (no max level cap).
 */
export class XPEngine {
  /**
   * Calculates the XP needed to clear the current level and reach the next one.
   * Scales mathematically. Cap the XP requirement exponential scaling at config.maxLevel
   * to prevent number overflow while allowing levels to grow indefinitely.
   */
  static getXPNeededForLevel(level: number): number {
    const config = ConfigService.getConfig().level;
    const clampedLevel = Math.min(config.maxLevel, Math.max(1, level));
    return Math.floor(config.baseXP * Math.pow(config.growthMultiplier, clampedLevel - 1));
  }

  /**
   * Calculates progress percentage inside the current level.
   */
  static getProgressPercent(currentXP: number, nextLevelXP: number): number {
    if (nextLevelXP <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((currentXP / nextLevelXP) * 100)));
  }

  /**
   * Computes the level, current XP, and next level threshold after an XP change.
   * Supports both additions (task completed) and subtractions (task uncompleted).
   * Leveling continues indefinitely beyond the config.maxLevel limit.
   */
  static addXP(
    level: number,
    totalXP: number, // current XP within the level
    cumulativeXP: number, // total lifetime XP
    xpChange: number
  ): {
    level: number;
    totalXP: number;
    nextLevelXP: number;
    cumulativeXP: number;
  } {
    const nextCumulativeXP = Math.max(0, cumulativeXP + xpChange);
    let nextXP = totalXP + xpChange;
    let nextLevel = level;
    let nextLevelXP = this.getXPNeededForLevel(nextLevel);

    // Handle leveling up (Indefinite Leveling)
    while (nextXP >= nextLevelXP) {
      nextXP -= nextLevelXP;
      nextLevel += 1;
      nextLevelXP = this.getXPNeededForLevel(nextLevel);
    }

    // Handle leveling down (on negative XP changes, if totalXP falls below 0)
    while (nextXP < 0 && nextLevel > 1) {
      nextLevel -= 1;
      nextLevelXP = this.getXPNeededForLevel(nextLevel);
      nextXP = nextLevelXP + nextXP;
    }

    return {
      level: nextLevel,
      totalXP: Math.max(0, nextXP),
      nextLevelXP,
      cumulativeXP: nextCumulativeXP,
    };
  }
}
