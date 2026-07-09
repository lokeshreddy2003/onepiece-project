import type { HakiType, HakiSkill } from '@/types';
import { ConfigService } from './ConfigService';

export class HakiEngine {
  /**
   * Calculates XP needed for a specific Haki level.
   * Scales at 1.3x exponentially.
   */
  static getXPNeededForLevel(level: number): number {
    return Math.floor(1000 * Math.pow(1.3, Math.max(1, level) - 1));
  }

  /**
   * Returns the dynamic title and next title for a given Haki discipline and level.
   */
  static getTitles(name: HakiType, level: number): { currentTitle: string; nextTitle: string } {
    if (name === 'Observation') {
      if (level <= 10) return { currentTitle: 'Awakened', nextTitle: 'Scout' };
      if (level <= 25) return { currentTitle: 'Scout', nextTitle: 'Seer' };
      if (level <= 50) return { currentTitle: 'Seer', nextTitle: 'Master Observer' };
      if (level <= 75) return { currentTitle: 'Master Observer', nextTitle: 'Future Sight' };
      return { currentTitle: 'Future Sight', nextTitle: 'Max Title' };
    }
    if (name === 'Armament') {
      if (level <= 10) return { currentTitle: 'Iron Skin', nextTitle: 'Steel Fist' };
      if (level <= 25) return { currentTitle: 'Steel Fist', nextTitle: 'Battle Hardened' };
      if (level <= 50) return { currentTitle: 'Battle Hardened', nextTitle: 'Black Blade' };
      if (level <= 75) return { currentTitle: 'Black Blade', nextTitle: 'Master of Armament' };
      return { currentTitle: 'Master of Armament', nextTitle: 'Max Title' };
    }
    if (name === 'Conqueror') {
      if (level <= 10) return { currentTitle: 'Awakened Will', nextTitle: 'Dominating Presence' };
      if (level <= 25) return { currentTitle: 'Dominating Presence', nextTitle: 'King\'s Spirit' };
      if (level <= 50) return { currentTitle: 'King\'s Spirit', nextTitle: 'Supreme King' };
      if (level <= 75) return { currentTitle: 'Supreme King', nextTitle: 'Emperor\'s Will' };
      return { currentTitle: 'Emperor\'s Will', nextTitle: 'Max Title' };
    }
    return { currentTitle: 'Initiate', nextTitle: 'Awakened' };
  }

  /**
   * Applies XP to a Haki skill and calculates leveling up & titles.
   */
  static updateHakiSkill(skill: HakiSkill, xpChange: number): HakiSkill {
    const config = ConfigService.getConfig().haki;
    
    // Get Haki multiplier from config
    let multiplier = 1.0;
    if (skill.name === 'Observation') multiplier = config.observationMultiplier;
    else if (skill.name === 'Armament') multiplier = config.armamentMultiplier;
    else if (skill.name === 'Conqueror') multiplier = config.conquerorMultiplier;

    // Apply multiplier
    const adjustedXPChange = xpChange * multiplier;
    let currentXP = skill.currentXP + adjustedXPChange;
    let level = skill.level;
    let nextLevelXP = this.getXPNeededForLevel(level);

    // Handle leveling up
    while (currentXP >= nextLevelXP) {
      currentXP -= nextLevelXP;
      level += 1;
      nextLevelXP = this.getXPNeededForLevel(level);
    }

    // Handle leveling down
    while (currentXP < 0 && level > 1) {
      level -= 1;
      nextLevelXP = this.getXPNeededForLevel(level);
      currentXP = nextLevelXP + currentXP;
    }

    const { currentTitle, nextTitle } = this.getTitles(skill.name, level);

    return {
      ...skill,
      level,
      currentXP: Math.max(0, currentXP),
      nextLevelXP,
      currentTitle,
      nextTitle,
    };
  }

  /**
   * Updates all Haki skills, but only applies XP delta to the target Haki skill.
   */
  static updateHakiList(skills: HakiSkill[], xpChange: number, targetHaki: HakiType): HakiSkill[] {
    return skills.map(skill => {
      // Re-calculate titles even for unchanged Haki skills in case level was modified directly
      if (skill.name !== targetHaki) {
        const { currentTitle, nextTitle } = this.getTitles(skill.name, skill.level);
        return { ...skill, currentTitle, nextTitle };
      }
      return this.updateHakiSkill(skill, xpChange);
    });
  }
}
