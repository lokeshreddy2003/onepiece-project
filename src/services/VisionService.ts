import type { LifeVision, Goal } from '@/types';

// ─── VisionService ────────────────────────────────────────────────────────────

export class VisionService {
  /**
   * Recalculate every vision's progressPercent based on its linked goals.
   * Returns a new visions array — does not mutate.
   */
  static recalculateProgress(visions: LifeVision[], goals: Goal[]): LifeVision[] {
    return visions.map(vision => {
      const linkedGoals = goals.filter(g => vision.goalIds.includes(g.id));
      if (linkedGoals.length === 0) return { ...vision, progressPercent: 0 };
      const avg = linkedGoals.reduce((sum, g) => sum + (g.progressPercent ?? 0), 0) / linkedGoals.length;
      return { ...vision, progressPercent: Math.round(avg) };
    });
  }

  /**
   * Return visions sorted by priority ascending (1 = most important first),
   * with Active visions before Archived/Completed.
   */
  static sorted(visions: LifeVision[]): LifeVision[] {
    return [...visions].sort((a, b) => {
      // Active first
      const statusScore = (v: LifeVision) => (v.status === 'Active' ? 0 : 1);
      const statusDiff = statusScore(a) - statusScore(b);
      if (statusDiff !== 0) return statusDiff;
      return a.priority - b.priority;
    });
  }

  /**
   * Get the highest-priority active vision, or undefined if none.
   */
  static topPriorityVision(visions: LifeVision[]): LifeVision | undefined {
    return this.sorted(visions).find(v => v.status === 'Active');
  }

  /**
   * Attach a goal to a vision. Returns updated visions array.
   */
  static attachGoal(visions: LifeVision[], visionId: string, goalId: string): LifeVision[] {
    return visions.map(v =>
      v.id === visionId && !v.goalIds.includes(goalId)
        ? { ...v, goalIds: [...v.goalIds, goalId] }
        : v
    );
  }

  /**
   * Detach a goal from its vision. Returns updated visions array.
   */
  static detachGoal(visions: LifeVision[], goalId: string): LifeVision[] {
    return visions.map(v => ({ ...v, goalIds: v.goalIds.filter(id => id !== goalId) }));
  }

  /**
   * Archive a vision by id. Returns updated visions array.
   */
  static archive(visions: LifeVision[], id: string): LifeVision[] {
    const today = new Date().toISOString().split('T')[0];
    return visions.map(v =>
      v.id === id ? { ...v, status: 'Archived' as const, archivedAt: today } : v
    );
  }

  /**
   * Reorder a vision to a new priority slot, shifting others as needed.
   */
  static reorder(visions: LifeVision[], id: string, newPriority: number): LifeVision[] {
    const active = this.sorted(visions.filter(v => v.status === 'Active'));
    const others = visions.filter(v => v.status !== 'Active');
    const idx = active.findIndex(v => v.id === id);
    if (idx === -1) return visions;
    const [moved] = active.splice(idx, 1);
    active.splice(Math.max(0, newPriority - 1), 0, moved);
    const reindexed = active.map((v, i) => ({ ...v, priority: i + 1 }));
    return [...reindexed, ...others];
  }
}
