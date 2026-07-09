import type { PlayerProfile, Mission, Goal } from '@/types';

export class RecommendationService {
  /**
   * Generates dynamic recommendations based on player stats, Haki focuses, and milestone progresses.
   */
  static getRecommendations(
    player: PlayerProfile,
    missions: Mission[],
    goals: Goal[]
  ): string[] {
    const recommendations: string[] = [];

    // 1. Check lowest Haki
    const hakiList = player.haki || [];
    const obs = hakiList.find(h => h.name === 'Observation')?.level ?? 1;
    const arm = hakiList.find(h => h.name === 'Armament')?.level ?? 1;
    const conq = hakiList.find(h => h.name === 'Conqueror')?.level ?? 1;

    const minHakiVal = Math.min(obs, arm, conq);
    if (obs === minHakiVal) {
      recommendations.push("👁️ Observation Haki is currently your lowest discipline. Focus on Knowledge, focus, or study tasks to sharpen your senses.");
    } else if (arm === minHakiVal) {
      recommendations.push("💪 Armament Haki is currently lagging behind. Focus on fitness, workouts, or physical health tasks to build armor.");
    } else {
      recommendations.push("👑 Conqueror Haki focus needed. Challenge yourself with high impact discipline tasks or Boss battles to assert your will.");
    }

    // 2. Check Milestones close to completion
    (goals || []).forEach(goal => {
      if (goal.status === 'Active') {
        const pendingMilestones = goal.milestones.filter(m => m.status === 'Pending');
        pendingMilestones.forEach(m => {
          if (m.completionRate >= 50 && m.completionRate < 100) {
            if (m.isBossBattle) {
              recommendations.push(`⚔️ Boss Battle Milestone "${m.name}" is at ${m.completionRate}%! Complete linked tasks to unlock the battle.`);
            } else {
              recommendations.push(`🎯 Milestone "${m.name}" is close to completion (${m.completionRate}%). Finish linked tasks to claim the reward: "${m.rewardName}".`);
            }
          }
        });
      }
    });

    // Fallback recommendation
    if (recommendations.length < 2) {
      recommendations.push("⛵ Chart your own course! Keep your streak alive by completing daily tasks and setting sail to new islands.");
    }

    return recommendations;
  }
}
