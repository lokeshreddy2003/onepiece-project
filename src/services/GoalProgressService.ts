import type { Goal, Mission } from '@/types';
import { MilestoneService } from './MilestoneService';

export class GoalProgressService {
  /**
   * Recalculates goal progress percentage as the average of its milestones' progress.
   * Identifies the current active milestone.
   */
  static calculateGoalProgress(
    goal: Goal,
    missions: Mission[]
  ): Goal {
    const updatedMilestones = (goal.milestones || []).map(milestone => {
      const calc = MilestoneService.calculateProgress(milestone, missions);
      return {
        ...milestone,
        completionRate: calc.completionRate,
        status: calc.status,
      };
    });

    const totalMilestones = updatedMilestones.length;
    let progressPercent = 0;
    if (totalMilestones > 0) {
      const sum = updatedMilestones.reduce((acc, m) => acc + m.completionRate, 0);
      progressPercent = Math.round(sum / totalMilestones);
    }

    // Determine current milestone (first pending, or last if all completed)
    const pendingMilestone = updatedMilestones.find(m => m.status === 'Pending');
    const currentMilestoneId = pendingMilestone
      ? pendingMilestone.id
      : updatedMilestones[updatedMilestones.length - 1]?.id;

    const allCompleted = updatedMilestones.length > 0 && updatedMilestones.every(m => m.status === 'Completed');
    const status: Goal['status'] = allCompleted ? 'Completed' : goal.status;

    return {
      ...goal,
      milestones: updatedMilestones,
      progressPercent,
      currentMilestoneId,
      status,
    };
  }
}
