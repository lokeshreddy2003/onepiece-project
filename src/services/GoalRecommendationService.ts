import type { LifeVision, Goal, HakiType } from '@/types';
import { VisionService } from './VisionService';

export interface GoalRecommendation {
  goal: Goal;
  vision: LifeVision;
  reason: string;
  urgency: 'Critical' | 'High' | 'Medium' | 'Low';
}

// ─── GoalRecommendationService ────────────────────────────────────────────────

export class GoalRecommendationService {
  /**
   * Generate ranked goal recommendations sorted by:
   *   1. Vision priority (highest-priority vision first)
   *   2. Goal progress (closer to completion = more urgent)
   *   3. Goals with a pending boss milestone = Critical
   *
   * @param visions  - current life visions
   * @param goals    - current goals
   * @param limit    - max number of recommendations to return
   */
  static recommend(
    visions: LifeVision[],
    goals: Goal[],
    limit = 5
  ): GoalRecommendation[] {
    const sortedVisions = VisionService.sorted(visions).filter(v => v.status === 'Active');

    const results: GoalRecommendation[] = [];

    for (const vision of sortedVisions) {
      const linkedGoals = goals.filter(
        g => vision.goalIds.includes(g.id) && g.status === 'Active'
      );

      for (const goal of linkedGoals) {
        const hasBossMilestone = goal.milestones.some(
          m => m.isBossBattle && m.status === 'Pending' && m.completionRate >= 50
        );
        const progress = goal.progressPercent ?? 0;

        let urgency: GoalRecommendation['urgency'];
        let reason: string;

        if (hasBossMilestone) {
          urgency = 'Critical';
          reason = `A Boss Milestone in "${goal.name}" is over 50% — finish it to claim the reward.`;
        } else if (progress >= 75) {
          urgency = 'High';
          reason = `"${goal.name}" is at ${progress}% — you're almost there! Push through.`;
        } else if (progress >= 40) {
          urgency = 'Medium';
          reason = `"${goal.name}" is halfway. Keep momentum to complete your ${vision.name} vision.`;
        } else {
          urgency = 'Low';
          reason = `"${goal.name}" is just getting started. Lay the groundwork for your ${vision.name} vision.`;
        }

        results.push({ goal, vision, reason, urgency });
      }
    }

    // Sort: Critical → High → Medium → Low
    const urgencyRank: Record<GoalRecommendation['urgency'], number> = {
      Critical: 0, High: 1, Medium: 2, Low: 3,
    };

    return results
      .sort((a, b) => urgencyRank[a.urgency] - urgencyRank[b.urgency])
      .slice(0, limit);
  }

  /**
   * Return a plain string array of recommendation reasons, suitable for the
   * Daily Briefing overlay.
   */
  static summarize(visions: LifeVision[], goals: Goal[], limit = 3): string[] {
    const urgencyEmoji: Record<GoalRecommendation['urgency'], string> = {
      Critical: '⚔️', High: '🎯', Medium: '🌊', Low: '⚓',
    };
    return this.recommend(visions, goals, limit).map(
      r => `${urgencyEmoji[r.urgency]} ${r.reason}`
    );
  }
}
