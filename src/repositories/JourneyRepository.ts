import type { SupabaseClient } from '@supabase/supabase-js';
import type { Island, WeeklyBoss } from '@/types';

export class JourneyRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchJourneyProgress(userId: string) {
    const { data, error } = await this.supabase
      .from('player_islands')
      .select('*')
      .eq('player_id', userId);

    if (error) throw error;
    return data || [];
  }

  async updateIslandProgress(userId: string, islandId: string, patch: any) {
    const { error } = await this.supabase
      .from('player_islands')
      .update(patch)
      .eq('player_id', userId)
      .eq('island_id', islandId);

    if (error) throw error;
  }

  async unlockIsland(userId: string, islandId: string) {
    const { error } = await this.supabase
      .from('player_islands')
      .upsert({
        player_id: userId,
        island_id: islandId,
        unlocked: true,
        unlock_date: new Date().toISOString().split('T')[0]
      }, {
        onConflict: 'player_id,island_id'
      });

    if (error) throw error;
  }

  async fetchWeeklyBosses(userId: string): Promise<WeeklyBoss[]> {
    const { data, error } = await this.supabase
      .from('weekly_bosses')
      .select('*')
      .eq('player_id', userId);

    if (error) throw error;
    return (data || []).map(r => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      completionRate: r.completion_rate,
      rewardXP: r.reward_xp,
      potentialUnlock: r.potential_unlock || '',
      deadline: r.deadline || undefined
    }));
  }

  async addWeeklyBoss(userId: string, boss: WeeklyBoss) {
    const { error } = await this.supabase
      .from('weekly_bosses')
      .insert({
        id: boss.id,
        player_id: userId,
        name: boss.name,
        description: boss.description || null,
        completion_rate: boss.completionRate,
        reward_xp: boss.rewardXP,
        potential_unlock: boss.potentialUnlock,
        deadline: boss.deadline || null
      });

    if (error) throw error;
  }

  async updateWeeklyBoss(userId: string, id: string, patch: Partial<WeeklyBoss>) {
    const dbPatch: any = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.completionRate !== undefined) dbPatch.completion_rate = patch.completionRate;
    if (patch.rewardXP !== undefined) dbPatch.reward_xp = patch.rewardXP;
    if (patch.potentialUnlock !== undefined) dbPatch.potential_unlock = patch.potentialUnlock;
    if (patch.deadline !== undefined) dbPatch.deadline = patch.deadline;

    const { error } = await this.supabase
      .from('weekly_bosses')
      .update(dbPatch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async deleteWeeklyBoss(userId: string, id: string) {
    const { error } = await this.supabase
      .from('weekly_bosses')
      .delete()
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }
}
