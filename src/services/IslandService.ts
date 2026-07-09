import type { Island } from '@/types';

export class IslandService {
  /**
   * Completes an island, marks it as conquered, and logs the completion date.
   */
  static completeIsland(island: Island): Island {
    return {
      ...island,
      completed: true,
      isCurrent: false,
      completionDate: new Date().toISOString().split('T')[0],
    };
  }

  /**
   * Unlocks an island, making it available for exploration, and logs the unlock date.
   */
  static unlockIsland(island: Island): Island {
    return {
      ...island,
      unlocked: true,
      unlockDate: new Date().toISOString().split('T')[0],
    };
  }
}
