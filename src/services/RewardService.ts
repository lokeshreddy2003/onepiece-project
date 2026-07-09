import type { PlayerProfile, Island, DevilFruit, LegendaryWeapon, Achievement } from '@/types';

export interface TitleReward {
  name: string;
  description: string;
  unlockCondition: string;
  unlockRule: string;
  obtainedDate?: string;
  locked: boolean;
}

export class RewardService {
  /**
   * Evaluates a rule string against player stats and journey status.
   * Format: 
   * - "level:10"
   * - "streak:7"
   * - "tasks:50"
   * - "bounty:50000000"
   * - "islands:5"
   * - "haki:Armament:10"
   */
  static evaluateRule(
    rule: string | undefined,
    player: PlayerProfile,
    islands: Island[]
  ): boolean {
    if (!rule) return false;
    try {
      const parts = rule.split(':');
      const key = parts[0].toLowerCase();

      switch (key) {
        case 'level':
          return player.level >= parseInt(parts[1] || '0', 10);
        case 'streak':
          return player.stats.longestStreak >= parseInt(parts[1] || '0', 10);
        case 'tasks':
          return player.stats.tasksCompleted >= parseInt(parts[1] || '0', 10);
        case 'bounty':
          return player.bounty >= parseInt(parts[1] || '0', 10);
        case 'islands': {
          const unlockedCount = islands.filter(i => i.unlocked).length;
          return unlockedCount >= parseInt(parts[1] || '0', 10);
        }
        case 'haki': {
          const hakiName = parts[1]; // e.g. "Armament"
          const reqLevel = parseInt(parts[2] || '0', 10);
          const skill = player.haki.find(h => h.name.toLowerCase() === hakiName.toLowerCase());
          return skill ? skill.level >= reqLevel : false;
        }
        default:
          return false;
      }
    } catch (e) {
      console.warn(`[RewardService] Error evaluating rule "${rule}":`, e);
      return false;
    }
  }

  /**
   * Automatically scans and unlocks all eligible rewards in the PlayerProfile.
   * Returns updated profile and list of new unlocks.
   */
  static evaluateAll(
    player: PlayerProfile,
    islands: Island[]
  ): {
    player: PlayerProfile;
    newUnlocks: string[];
  } {
    const newUnlocks: string[] = [];
    const dateStr = new Date().toISOString().split('T')[0];

    // 1. Devil Fruits
    const updatedFruits = player.collections.devilFruits.map(fruit => {
      if (!fruit.locked) return fruit;
      // Get rule (or generate default rules based on unlockCondition)
      const rule = this.getDefaultFruitRule(fruit.name);
      if (this.evaluateRule(rule, player, islands)) {
        newUnlocks.push(`Devil Fruit: ${fruit.name}`);
        return { ...fruit, locked: false, obtainedDate: dateStr };
      }
      return fruit;
    });

    // 2. Weapons
    const updatedWeapons = player.collections.weapons.map(weapon => {
      if (!weapon.locked) return weapon;
      const rule = this.getDefaultWeaponRule(weapon.name);
      if (this.evaluateRule(rule, player, islands)) {
        newUnlocks.push(`Weapon: ${weapon.name}`);
        return { ...weapon, locked: false, obtainedDate: dateStr };
      }
      return weapon;
    });

    // 3. Achievements
    const updatedAchievements = player.collections.achievements.map(ach => {
      if (ach.unlocked) return ach;
      const rule = this.getDefaultAchievementRule(ach.title);
      if (this.evaluateRule(rule, player, islands)) {
        newUnlocks.push(`Achievement: ${ach.title}`);
        return { ...ach, unlocked: true, progress: 100, obtainedDate: dateStr };
      }
      return ach;
    });

    // 4. Custom Titles list
    const defaultTitlesList = this.getDefaultTitles();
    const updatedTitles: TitleReward[] = defaultTitlesList.map(t => {
      // Find if already unlocked in collections (unlockedTitles is a list of objects or strings, let's keep it safe)
      const existing = player.collections.unlockedTitles.find((nameOrObj: any) => {
        const name = typeof nameOrObj === 'string' ? nameOrObj : nameOrObj.name;
        return name === t.name;
      });

      if (existing) {
        // If it's a string, convert to object
        return typeof existing === 'string' 
          ? { ...t, locked: false, obtainedDate: dateStr } 
          : { ...t, locked: false, obtainedDate: existing.obtainedDate || dateStr };
      }

      if (this.evaluateRule(t.unlockRule, player, islands)) {
        newUnlocks.push(`Title: ${t.name}`);
        return { ...t, locked: false, obtainedDate: dateStr };
      }

      return t;
    });

    // Extract unlocked title names to keep backwards compatibility if components expect string[]
    // Wait, let's keep unlockedTitles in collections as TitleReward[] and just handle conversion inside store.tsx!
    // That way it is extremely clean.

    const updatedProfile: PlayerProfile = {
      ...player,
      collections: {
        ...player.collections,
        devilFruits: updatedFruits,
        weapons: updatedWeapons,
        achievements: updatedAchievements,
        unlockedTitles: updatedTitles as any // Cast or map to keep consistent
      }
    };

    return {
      player: updatedProfile,
      newUnlocks
    };
  }

  // --- Helper maps for dynamic rules to avoid hardcoding logic ---

  private static getDefaultFruitRule(name: string): string {
    const rules: Record<string, string> = {
      'Gomu Gomu no Mi': 'level:15',
      'Mera Mera no Mi': 'streak:7',
      'Gura Gura no Mi': 'level:50',
      'Yami Yami no Mi': 'tasks:100',
      'Hito Hito no Mi': 'tasks:20',
      'Neko Neko no Mi, Model: Leopard': 'tasks:30',
      'Zou Zou no Mi': 'tasks:40',
      'Ryu Ryu no Mi, Model: Allosaurus': 'level:20',
      'Ryu Ryu no Mi, Model: Pteranodon': 'islands:3',
      'Zou Zou no Mi, Model: Mammoth': 'streak:10',
      'Tori Tori no Mi, Model: Phoenix': 'streak:5',
      'Hito Hito no Mi, Model: Daibutsu': 'haki:Observation:15',
      'Hito Hito no Mi, Model: Nika': 'islands:20',
    };
    return rules[name] || 'level:999'; // fallback to high requirement if undefined
  }

  private static getDefaultWeaponRule(name: string): string {
    const rules: Record<string, string> = {
      'Wado Ichimonji': 'haki:Armament:5',
      'Shusui': 'bounty:50000000',
      'Enma': 'haki:Conqueror:8',
      'Nidai Kitetsu': 'tasks:30',
      'Ame no Habakiri': 'haki:Conqueror:10',
      'Yubashiri': 'islands:5',
      'Kashu': 'tasks:15',
      'Sandai Kitetsu': 'tasks:10',
      'Shigure': 'tasks:15',
      'Gryphon': 'islands:8',
      'Kikoku': 'tasks:25',
      'Soul Solid': 'tasks:15',
      'Yoru': 'haki:Armament:30',
      'Murakumogiri': 'tasks:100',
      'Ace': 'level:50',
      'Kabuto': 'streak:7',
      'Sorcery Clima-Tact': 'haki:Observation:5',
    };
    return rules[name] || 'level:999';
  }

  private static getDefaultAchievementRule(title: string): string {
    const rules: Record<string, string> = {
      'First Voyage': 'tasks:1',
      'Grand Line Entrance': 'islands:3',
      'New World Pioneer': 'islands:10',
      'Haki Apprentice': 'level:5',
      'Color of Arms Master': 'haki:Armament:8',
      'Supreme Commander': 'haki:Conqueror:8',
      'Unshakable Foundation': 'tasks:20',
      'Iron Will': 'tasks:10',
      'Scholar of Ohara': 'haki:Observation:8',
      'Beast of the Sea': 'haki:Armament:15',
      'First Bounty Spike': 'bounty:50000000',
      'The Pirate Begins': 'streak:5',
      'King of the Sea': 'streak:30',
      'First Boss Defeated': 'tasks:1', // evaluated on boss completion
    };
    return rules[title] || 'level:999';
  }

  static getDefaultTitles(): TitleReward[] {
    return [
      { name: 'Rookie', description: 'Just starting out on the Grand Line.', unlockCondition: 'Reach Level 1', unlockRule: 'level:1', locked: false },
      { name: 'Grand Line Voyager', description: 'Experienced navigator of the high seas.', unlockCondition: 'Reach Level 25', unlockRule: 'level:25', locked: true },
      { name: 'Super Rookie', description: 'A rising rookie making a name.', unlockCondition: 'Reach Level 50', unlockRule: 'level:50', locked: true },
      { name: 'Yonko Commander', description: 'Capable of commanding a fleet.', unlockCondition: 'Reach Level 75', unlockRule: 'level:75', locked: true },
      { name: 'Emperor of the Sea', description: 'One of the rulers of the New World.', unlockCondition: 'Reach Level 100', unlockRule: 'level:100', locked: true },
      { name: 'The Scholar', description: 'Driven by observation and learning.', unlockCondition: 'Reach Level 15 in Observation Haki', unlockRule: 'haki:Observation:15', locked: true },
      { name: 'Iron Will', description: 'Possessing unbreakable physical strength.', unlockCondition: 'Reach Level 15 in Armament Haki', unlockRule: 'haki:Armament:15', locked: true },
      { name: 'Storm Breaker', description: 'Master of Conqueror Haki discipline.', unlockCondition: 'Reach Level 15 in Conqueror Haki', unlockRule: 'haki:Conqueror:15', locked: true },
    ];
  }
}
