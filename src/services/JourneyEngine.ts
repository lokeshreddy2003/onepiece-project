import type { Island } from '@/types';

export class JourneyEngine {
  /**
   * Processes the island progression based on current cumulative XP.
   * Returns the updated island list, the current active island name,
   * journey percentage, and the name of any newly unlocked island.
   */
  static processJourney(
    currentIslands: Island[],
    lifetimeXP: number
  ): {
    islands: Island[];
    currentIslandName: string;
    journeyPercent: number;
    newlyUnlockedIslandName: string | null;
  } {
    let newlyUnlockedIslandName: string | null = null;

    // Map through islands and update unlocked status based on XP requirement
    const updatedIslands = currentIslands.map(island => {
      const shouldBeUnlocked = lifetimeXP >= island.xpRequirement;
      if (shouldBeUnlocked && !island.unlocked) {
        newlyUnlockedIslandName = island.name;
        return { ...island, unlocked: true };
      }
      return { ...island, unlocked: shouldBeUnlocked };
    });

    // Find the highest sequence index unlocked to set as the current island
    const lastUnlockedIdx = [...updatedIslands].reverse().findIndex(i => i.unlocked);
    let currentIslandName = currentIslands[0]?.name || 'Foosha Village';

    if (lastUnlockedIdx >= 0) {
      const highestUnlocked = updatedIslands[updatedIslands.length - 1 - lastUnlockedIdx];
      currentIslandName = highestUnlocked.name;

      // Update isCurrent flags so only the highest unlocked is marked current
      updatedIslands.forEach(i => {
        i.isCurrent = i.name === currentIslandName;
      });
    }

    const totalIslands = updatedIslands.length;
    const unlockedCount = updatedIslands.filter(i => i.unlocked).length;
    const journeyPercent = totalIslands > 0 ? Math.round((unlockedCount / totalIslands) * 100) : 0;

    return {
      islands: updatedIslands,
      currentIslandName,
      journeyPercent,
      newlyUnlockedIslandName,
    };
  }
}
