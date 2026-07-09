import type { PlayerProfile, Island, Saga } from '@/types';
import { ChronicleService } from './ChronicleService';

export class SagaService {
  /**
   * Evaluates all Sagas against completed islands and updates player sagas and unlocks.
   * Returns the updated player profile and any newly completed saga details.
   */
  static evaluateSagaCompletions(
    player: PlayerProfile,
    islands: Island[]
  ): {
    player: PlayerProfile;
    newlyCompletedSaga: Saga | null;
  } {
    let updatedPlayer = { ...player };
    let newlyCompletedSaga: Saga | null = null;

    const currentSagas = player.sagas || [];
    const nextSagas = currentSagas.map(saga => {
      if (saga.completed) return saga;

      // Check if all islands in this saga are completed
      const allCompleted = saga.islands.every(islandName => {
        const is = islands.find(i => i.name === islandName);
        return is ? is.completed : false;
      });

      if (allCompleted) {
        newlyCompletedSaga = {
          ...saga,
          completed: true,
          unlockedAt: new Date().toISOString(),
        };

        // Grant prestige reward
        if (saga.rewardType === 'Ship') {
          const unlockedShips = updatedPlayer.unlockedShips || [];
          if (!unlockedShips.includes(saga.rewardName)) {
            updatedPlayer.unlockedShips = [...unlockedShips, saga.rewardName];
          }
          updatedPlayer.activeShip = saga.rewardName;
        } else if (saga.rewardType === 'Title') {
          const unlockedTitles = updatedPlayer.collections.unlockedTitles || [];
          const exists = unlockedTitles.some(t => typeof t === 'string' ? t === saga.rewardName : t.name === saga.rewardName);
          if (!exists) {
            updatedPlayer.collections.unlockedTitles = [
              ...unlockedTitles,
              {
                name: saga.rewardName,
                obtainedDate: new Date().toISOString().split('T')[0],
                unlockRule: `Conquer ${saga.name}`,
                description: `A prestigious reward awarded for conquering all islands of the ${saga.name}.`,
              }
            ];
          }
        }

        // Log to Captain's Chronicle
        updatedPlayer = ChronicleService.logMilestone(
          updatedPlayer,
          'saga_complete',
          `Conquered ${saga.name}`,
          `Successfully sailed through and conquered all islands in the ${saga.name}! Reward unlocked: ${saga.rewardName}`
        );

        return newlyCompletedSaga;
      }

      return saga;
    });

    updatedPlayer.sagas = nextSagas;

    return {
      player: updatedPlayer,
      newlyCompletedSaga,
    };
  }
}
