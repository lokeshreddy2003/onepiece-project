import type { Goal, Milestone, Mission, PlayerProfile } from '@/types';
import { GoalProgressService } from './GoalProgressService';
import { ChronicleService } from './ChronicleService';

export class GoalService {
  /**
   * Recalculates all goals and milestones against the task registry.
   * Logs achievements to the Chronicle and triggers boss battle callbacks.
   */
  static evaluateGoalProgression(
    goals: Goal[],
    missions: Mission[],
    player: PlayerProfile
  ): {
    goals: Goal[];
    player: PlayerProfile;
    newlyCompletedBossMilestone: Milestone | null;
  } {
    let updatedPlayer = { ...player };
    let newlyCompletedBossMilestone: Milestone | null = null;

    const nextGoals = (goals || []).map(goal => {
      // Find previous states to identify transitions
      const prevGoal = goal;
      const updatedGoal = GoalProgressService.calculateGoalProgress(goal, missions);

      // Check each milestone for completion transitions
      updatedGoal.milestones.forEach((milestone, idx) => {
        const prevMilestone = prevGoal.milestones?.find(m => m.id === milestone.id);
        const transitioned = milestone.status === 'Completed' && (!prevMilestone || prevMilestone.status === 'Pending');

        if (transitioned) {
          // Log standard milestone completion
          updatedPlayer = ChronicleService.logMilestone(
            updatedPlayer,
            'milestone_complete',
            `Completed Milestone: ${milestone.name}`,
            `Successfully reached milestone target for the goal "${updatedGoal.name}".`
          );

          // Handle Boss Battle achievements
          if (milestone.isBossBattle) {
            newlyCompletedBossMilestone = milestone;

            // Log boss battle victory to Chronicle
            updatedPlayer = ChronicleService.logMilestone(
              updatedPlayer,
              'boss_victory',
              `Goal Boss Defeated: ${milestone.name}`,
              `Conquered the ultimate goal challenge boss battle. Prestige Reward: ${milestone.rewardName}`
            );

            // Grant milestone reward item (add to unlocked titles or weapons)
            const unlockedTitles = updatedPlayer.collections.unlockedTitles || [];
            if (milestone.rewardName && !unlockedTitles.includes(milestone.rewardName)) {
              updatedPlayer.collections.unlockedTitles = [
                ...unlockedTitles,
                {
                  name: milestone.rewardName,
                  obtainedDate: new Date().toISOString().split('T')[0],
                  unlockRule: `Conquer ${milestone.name}`,
                  description: `Awarded for completing the boss milestone "${milestone.name}" of "${updatedGoal.name}".`,
                }
              ];
            }
          }
        }
      });

      // Check if entire Goal completed transition
      const goalTransitioned = updatedGoal.status === 'Completed' && prevGoal.status !== 'Completed';
      if (goalTransitioned) {
        updatedPlayer = ChronicleService.logMilestone(
          updatedPlayer,
          'achievement',
          `Conquered Goal: ${updatedGoal.name}`,
          `Finished all milestones for "${updatedGoal.name}". Ultimate Goal Reward claimed: ${updatedGoal.rewardName}`
        );

        // Grant main goal reward
        if (updatedGoal.rewardName) {
          const unlockedTitles = updatedPlayer.collections.unlockedTitles || [];
          const exists = unlockedTitles.some(t => typeof t === 'string' ? t === updatedGoal.rewardName : t.name === updatedGoal.rewardName);
          if (!exists) {
            updatedPlayer.collections.unlockedTitles = [
              ...unlockedTitles,
              {
                name: updatedGoal.rewardName,
                obtainedDate: new Date().toISOString().split('T')[0],
                unlockRule: `Complete Goal: ${updatedGoal.name}`,
                description: `Claimed for completing the goal "${updatedGoal.name}".`,
              }
            ];
          }
        }
      }

      return updatedGoal;
    });

    return {
      goals: nextGoals,
      player: updatedPlayer,
      newlyCompletedBossMilestone,
    };
  }
}
