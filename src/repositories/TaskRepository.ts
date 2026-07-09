import type { SupabaseClient } from '@supabase/supabase-js';
import type { Mission, Habit, HabitSnapshot } from '@/types';

export class TaskRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchMissions(userId: string): Promise<Mission[]> {
    const { data, error } = await this.supabase
      .from('missions')
      .select('*')
      .eq('player_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []).map(r => ({
      id: r.id,
      title: r.title,
      description: r.description || undefined,
      xp: r.xp,
      difficulty: r.difficulty as any,
      estimatedTime: r.estimated_time || '',
      haki: r.haki as any,
      category: r.category as any,
      repeat: r.repeat as any,
      completed: r.completed,
      completedAt: r.completed_at || undefined,
      createdAt: r.created_at || undefined,
      milestoneId: r.milestone_id || undefined
    }));
  }

  async addMission(userId: string, mission: Mission) {
    const { error } = await this.supabase
      .from('missions')
      .insert({
        id: mission.id,
        player_id: userId,
        milestone_id: mission.milestoneId || null,
        title: mission.title,
        description: mission.description || null,
        xp: mission.xp,
        difficulty: mission.difficulty,
        estimated_time: mission.estimatedTime,
        haki: mission.haki,
        category: mission.category,
        repeat: mission.repeat,
        completed: mission.completed,
        completed_at: mission.completedAt || null
      });

    if (error) throw error;
  }

  async updateMission(userId: string, id: string, patch: Partial<Mission>) {
    const dbPatch: any = {};
    if (patch.title !== undefined) dbPatch.title = patch.title;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.xp !== undefined) dbPatch.xp = patch.xp;
    if (patch.difficulty !== undefined) dbPatch.difficulty = patch.difficulty;
    if (patch.estimatedTime !== undefined) dbPatch.estimated_time = patch.estimatedTime;
    if (patch.haki !== undefined) dbPatch.haki = patch.haki;
    if (patch.category !== undefined) dbPatch.category = patch.category;
    if (patch.repeat !== undefined) dbPatch.repeat = patch.repeat;
    if (patch.completed !== undefined) dbPatch.completed = patch.completed;
    if (patch.completedAt !== undefined) dbPatch.completed_at = patch.completedAt;
    if (patch.milestoneId !== undefined) dbPatch.milestone_id = patch.milestoneId;

    const { error } = await this.supabase
      .from('missions')
      .update(dbPatch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async deleteMission(userId: string, id: string) {
    const { error } = await this.supabase
      .from('missions')
      .delete()
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async fetchHabits(userId: string): Promise<Habit[]> {
    const { data, error } = await this.supabase
      .from('habits')
      .select('*, missions(title)')
      .eq('player_id', userId);

    if (error) throw error;
    return (data || []).map((r: any) => ({
      id: r.id,
      missionId: r.mission_id,
      missionTitle: r.missions?.title || 'Unknown Task',
      chainLength: r.chain_length,
      personalBest: r.personal_best,
      lastCompletedDate: r.last_completed_date || undefined,
      shieldActive: r.shield_active,
      shieldUsedDate: r.shield_used_date || undefined,
      totalCompletions: r.total_completions,
      createdAt: r.created_at || undefined
    }));
  }

  async addHabit(userId: string, habit: Habit) {
    const { error } = await this.supabase
      .from('habits')
      .insert({
        id: habit.id,
        player_id: userId,
        mission_id: habit.missionId,
        chain_length: habit.chainLength,
        personal_best: habit.personalBest,
        last_completed_date: habit.lastCompletedDate || null,
        shield_active: habit.shieldActive,
        shield_used_date: habit.shieldUsedDate || null,
        total_completions: habit.totalCompletions
      });

    if (error) throw error;
  }

  async updateHabit(userId: string, id: string, patch: Partial<Habit>) {
    const dbPatch: any = {};
    if (patch.chainLength !== undefined) dbPatch.chain_length = patch.chainLength;
    if (patch.personalBest !== undefined) dbPatch.personal_best = patch.personalBest;
    if (patch.lastCompletedDate !== undefined) dbPatch.last_completed_date = patch.lastCompletedDate;
    if (patch.shieldActive !== undefined) dbPatch.shield_active = patch.shieldActive;
    if (patch.shieldUsedDate !== undefined) dbPatch.shield_used_date = patch.shieldUsedDate;
    if (patch.totalCompletions !== undefined) dbPatch.total_completions = patch.totalCompletions;

    const { error } = await this.supabase
      .from('habits')
      .update(dbPatch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async addHabitSnapshot(userId: string, snapshot: Omit<HabitSnapshot, 'id'>) {
    const { error } = await this.supabase
      .from('habit_snapshots')
      .insert({
        player_id: userId,
        habit_id: snapshot.habitId,
        date: snapshot.date,
        chain_length_at_date: snapshot.chainLengthAtDate,
        completed_on_day: snapshot.completedOnDay
      });

    if (error) throw error;
  }
}
