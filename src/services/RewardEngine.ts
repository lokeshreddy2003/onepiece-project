import type { PlayerProfile } from '@/types';

export class RewardEngine {
  /**
   * Scans and updates locks for Devil Fruits, Weapons, Achievements, and Titles.
   * Returns the updated player profile and a list of new unlocking notifications.
   */
  static processUnlocks(player: PlayerProfile): {
    player: PlayerProfile;
    newUnlocks: string[];
  } {
    const newUnlocks: string[] = [];

    // 1. Devil Fruits unlocks based on streaks and overall level milestones
    const updatedFruits = player.collections.devilFruits.map(fruit => {
      if (!fruit.locked) return fruit;

      let shouldUnlock = false;
      if (fruit.name === 'Flame-Flame Fruit' && player.stats.longestStreak >= 7) {
        shouldUnlock = true;
      } else if (fruit.name === 'Gum-Gum Fruit' && player.level >= 15) {
        shouldUnlock = true;
      } else if (fruit.name === 'Tremor-Tremor Fruit' && player.level >= 50) {
        shouldUnlock = true;
      } else if (fruit.name === 'Dark-Dark Fruit' && player.stats.tasksCompleted >= 100) {
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        newUnlocks.push(`Devil Fruit: ${fruit.name}`);
        return { ...fruit, locked: false, obtainedDate: new Date().toISOString().split('T')[0] };
      }
      return fruit;
    });

    // 2. Weapons unlocks based on Level and Haki achievements
    const updatedWeapons = player.collections.weapons.map(weapon => {
      if (!weapon.locked) return weapon;

      let shouldUnlock = false;
      const armamentLevel = player.haki.find(h => h.name === 'Armament')?.level ?? 1;
      const observationLevel = player.haki.find(h => h.name === 'Observation')?.level ?? 1;

      if (weapon.name === 'Wado Ichimonji' && player.level >= 20) {
        shouldUnlock = true;
      } else if (weapon.name === 'Shusui' && armamentLevel >= 10) {
        shouldUnlock = true;
      } else if (weapon.name === 'Yoru' && armamentLevel >= 30) {
        shouldUnlock = true;
      } else if (weapon.name === 'Sandai Kitetsu' && player.level >= 10) {
        shouldUnlock = true;
      } else if (weapon.name === 'Kabuto Slingshot' && observationLevel >= 10) {
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        newUnlocks.push(`Weapon: ${weapon.name}`);
        return { ...weapon, locked: false, obtainedDate: new Date().toISOString().split('T')[0] };
      }
      return weapon;
    });

    // 3. Achievements unlocks based on tasks and Haki levels
    const updatedAchievements = player.collections.achievements.map(ach => {
      if (ach.unlocked) return ach;

      let shouldUnlock = false;
      if (ach.title === 'First Step' && player.stats.tasksCompleted >= 1) {
        shouldUnlock = true;
      } else if (ach.title === 'Haki Initiate' && player.haki.some(h => h.level >= 5)) {
        shouldUnlock = true;
      } else if (ach.title === 'Novice Sailor' && player.stats.tasksCompleted >= 20) {
        shouldUnlock = true;
      } else if (ach.title === 'Boss Slayer' && player.stats.tasksCompleted >= 5) {
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        newUnlocks.push(`Achievement: ${ach.title}`);
        return { ...ach, unlocked: true, progress: 100 };
      }
      return ach;
    });

    // 4. Cosmetic Titles based on level milestones
    const titles = [...player.collections.unlockedTitles];
    const checkAddTitle = (title: string) => {
      if (!titles.includes(title)) {
        titles.push(title);
        newUnlocks.push(`Title: ${title}`);
      }
    };

    if (player.level >= 10) checkAddTitle('Rookie');
    if (player.level >= 25) checkAddTitle('Grand Line Voyager');
    if (player.level >= 50) checkAddTitle('Super Rookie');
    if (player.level >= 75) checkAddTitle('Yonko Commander');
    if (player.level >= 100) checkAddTitle('Emperor of the Sea');
    if (player.level >= 150) checkAddTitle('Legendary Pirate');
    if (player.level >= 200) checkAddTitle('Grand Admiral');
    if (player.level >= 300) checkAddTitle('Supreme Conqueror');
    if (player.level >= 500) checkAddTitle('King of the Seas');
    if (player.level >= 1000) checkAddTitle('Pirate King Candidate');

    return {
      player: {
        ...player,
        collections: {
          devilFruits: updatedFruits,
          weapons: updatedWeapons,
          achievements: updatedAchievements,
          unlockedTitles: titles,
        },
      },
      newUnlocks,
    };
  }
}
