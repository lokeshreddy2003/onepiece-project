import type { SupabaseClient } from '@supabase/supabase-js';
import type { Goal, Milestone, LifeVision } from '@/types';

export class GoalRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchGoals(userId: string): Promise<Goal[]> {
    const { data: dbGoals, error: gError } = await this.supabase
      .from('goals')
      .select('*')
      .eq('player_id', userId);

    if (gError) throw gError;

    if (!dbGoals || dbGoals.length === 0) return [];

    const goalIds = dbGoals.map(g => g.id);
    const { data: dbMilestones, error: mError } = await this.supabase
      .from('milestones')
      .select('*')
      .in('goal_id', goalIds);

    if (mError) throw mError;

    return dbGoals.map(g => {
      const milestones = (dbMilestones || [])
        .filter(m => m.goal_id === g.id)
        .map(m => ({
          id: m.id,
          goalId: m.goal_id,
          name: m.name,
          description: m.description || '',
          completionRate: m.completion_rate,
          taskIds: [], // Resolved dynamically in GoalProgressService from active missions matching milestoneId
          rewardName: m.reward_name || '',
          status: m.status as any,
          isBossBattle: m.is_boss_battle
        }));

      return {
        id: g.id,
        name: g.name,
        description: g.description || '',
        category: g.category as any,
        status: g.status as any,
        startDate: g.start_date,
        targetDate: g.target_date,
        progressPercent: g.progress_percent,
        currentMilestoneId: g.current_milestone_id || undefined,
        rewardName: g.reward_name || '',
        icon: g.icon || '🎯',
        color: g.color || '#D4AF37',
        relatedHaki: g.related_haki as any,
        visionId: g.vision_id || undefined,
        milestones
      };
    });
  }

  async addGoal(userId: string, goal: Goal) {
    const { error } = await this.supabase
      .from('goals')
      .insert({
        id: goal.id,
        player_id: userId,
        vision_id: goal.visionId || null,
        name: goal.name,
        description: goal.description || null,
        category: goal.category,
        status: goal.status,
        start_date: goal.startDate,
        target_date: goal.targetDate,
        progress_percent: goal.progressPercent,
        current_milestone_id: goal.currentMilestoneId || null,
        reward_name: goal.rewardName || null,
        icon: goal.icon,
        color: goal.color,
        related_haki: goal.relatedHaki
      });

    if (error) throw error;
  }

  async updateGoal(userId: string, id: string, patch: Partial<Goal>) {
    const dbPatch: any = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.category !== undefined) dbPatch.category = patch.category;
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.startDate !== undefined) dbPatch.start_date = patch.startDate;
    if (patch.targetDate !== undefined) dbPatch.target_date = patch.targetDate;
    if (patch.progressPercent !== undefined) dbPatch.progress_percent = patch.progressPercent;
    if (patch.currentMilestoneId !== undefined) dbPatch.current_milestone_id = patch.currentMilestoneId;
    if (patch.rewardName !== undefined) dbPatch.reward_name = patch.rewardName;
    if (patch.icon !== undefined) dbPatch.icon = patch.icon;
    if (patch.color !== undefined) dbPatch.color = patch.color;
    if (patch.relatedHaki !== undefined) dbPatch.related_haki = patch.relatedHaki;
    if (patch.visionId !== undefined) dbPatch.vision_id = patch.visionId;

    const { error } = await this.supabase
      .from('goals')
      .update(dbPatch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async deleteGoal(userId: string, id: string) {
    const { error } = await this.supabase
      .from('goals')
      .delete()
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async addMilestone(milestone: Milestone) {
    const { error } = await this.supabase
      .from('milestones')
      .insert({
        id: milestone.id,
        goal_id: milestone.goalId,
        name: milestone.name,
        description: milestone.description || null,
        completion_rate: milestone.completionRate,
        reward_name: milestone.rewardName || null,
        status: milestone.status,
        is_boss_battle: milestone.isBossBattle
      });

    if (error) throw error;
  }

  async updateMilestone(id: string, patch: Partial<Milestone>) {
    const dbPatch: any = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.completionRate !== undefined) dbPatch.completion_rate = patch.completionRate;
    if (patch.rewardName !== undefined) dbPatch.reward_name = patch.rewardName;
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.isBossBattle !== undefined) dbPatch.is_boss_battle = patch.isBossBattle;

    const { error } = await this.supabase
      .from('milestones')
      .update(dbPatch)
      .eq('id', id);

    if (error) throw error;
  }

  async deleteMilestone(id: string) {
    const { error } = await this.supabase
      .from('milestones')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async fetchVisions(userId: string): Promise<LifeVision[]> {
    const { data, error } = await this.supabase
      .from('life_visions')
      .select('*')
      .eq('player_id', userId)
      .order('priority', { ascending: true });

    if (error) throw error;
    return (data || []).map(r => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      category: r.category as any,
      priority: r.priority,
      status: r.status as any,
      color: r.color || '#D4AF37',
      icon: r.icon || '🌟',
      goalIds: [], // Mapped dynamically in components based on goal.visionId
      progressPercent: 0, // Recalculated dynamically in VisionService
      createdAt: r.created_at,
      archivedAt: r.archived_at || undefined
    }));
  }

  async addVision(userId: string, vision: LifeVision) {
    const { error } = await this.supabase
      .from('life_visions')
      .insert({
        id: vision.id,
        player_id: userId,
        name: vision.name,
        description: vision.description || null,
        category: vision.category,
        priority: vision.priority,
        status: vision.status,
        color: vision.color,
        icon: vision.icon
      });

    if (error) throw error;
  }

  async updateVision(userId: string, id: string, patch: Partial<LifeVision>) {
    const dbPatch: any = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.category !== undefined) dbPatch.category = patch.category;
    if (patch.priority !== undefined) dbPatch.priority = patch.priority;
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.color !== undefined) dbPatch.color = patch.color;
    if (patch.icon !== undefined) dbPatch.icon = patch.icon;
    if (patch.archivedAt !== undefined) dbPatch.archived_at = patch.archivedAt;

    const { error } = await this.supabase
      .from('life_visions')
      .update(dbPatch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }
}
