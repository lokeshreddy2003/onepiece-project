import type { Milestone, Mission } from '@/types';

export class MilestoneService {
  /**
   * Automatically calculates milestone completion rate from linked tasks.
   */
  static calculateProgress(
    milestone: Milestone,
    missions: Mission[]
  ): {
    completionRate: number;
    status: Milestone['status'];
  } {
    // If no tasks are linked or registered yet, keep it pending at 0%
    const linkedMissions = missions.filter(m => String(m.milestoneId) === String(milestone.id));
    if (linkedMissions.length === 0) {
      return {
        completionRate: milestone.status === 'Completed' ? 100 : 0,
        status: milestone.status,
      };
    }

    const completedCount = linkedMissions.filter(m => m.completed).length;
    const rate = Math.round((completedCount / linkedMissions.length) * 100);

    return {
      completionRate: rate,
      status: rate === 100 ? 'Completed' : 'Pending',
    };
  }
}
