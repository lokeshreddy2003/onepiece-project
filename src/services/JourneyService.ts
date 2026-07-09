import type { Island, PlayerProfile } from '@/types';
import { IslandService } from './IslandService';

export class JourneyService {
  /**
   * Evaluates if the current active island's level, XP, Haki, and Boss Battle requirements
   * are fully completed. If satisfied, navigates the crew forward to the next island Stop.
   */
  static evaluateProgression(
    islands: Island[],
    player: PlayerProfile
  ): {
    islands: Island[];
    newlyReachedIslandName: string | null;
  } {
    let newlyReachedIslandName: string | null = null;
    let updatedIslands = islands.map(i => ({ ...i }));
    let hasProgressed = true;

    // Run in a loop to support sequential auto-unlocks if player stats far exceed requirement
    while (hasProgressed) {
      hasProgressed = false;
      const currentIdx = updatedIslands.findIndex(i => i.isCurrent);
      if (currentIdx === -1) break;

      const currentIsland = updatedIslands[currentIdx];

      // 1. Overall Level & XP Checks
      const levelMet = player.level >= currentIsland.levelRequirement;
      const xpMet = player.cumulativeXP >= currentIsland.xpRequirement;

      // 2. Haki Requirements Checks
      const obsLevel = player.haki.find(h => h.name === 'Observation')?.level ?? 1;
      const armLevel = player.haki.find(h => h.name === 'Armament')?.level ?? 1;
      const conqLevel = player.haki.find(h => h.name === 'Conqueror')?.level ?? 1;

      const observationMet = obsLevel >= currentIsland.hakiRequirements.Observation;
      const armamentMet = armLevel >= currentIsland.hakiRequirements.Armament;
      const conquerorMet = conqLevel >= currentIsland.hakiRequirements.Conqueror;

      // 3. Boss Battle Completion check
      const bossMet = currentIsland.bossBattle.completed;

      if (levelMet && xpMet && observationMet && armamentMet && conquerorMet && bossMet) {
        // Complete current island stop
        updatedIslands[currentIdx] = IslandService.completeIsland(currentIsland);

        // Unlock next island stop
        const nextIdx = currentIdx + 1;
        if (nextIdx < updatedIslands.length) {
          const nextIsland = updatedIslands[nextIdx];
          updatedIslands[nextIdx] = {
            ...IslandService.unlockIsland(nextIsland),
            isCurrent: true,
          };
          newlyReachedIslandName = nextIsland.name;
          hasProgressed = true; // check requirements on the next island stop
        }
      }
    }

    return {
      islands: updatedIslands,
      newlyReachedIslandName,
    };
  }
}
