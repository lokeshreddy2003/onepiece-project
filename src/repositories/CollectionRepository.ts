import type { SupabaseClient } from '@supabase/supabase-js';
import type { DevilFruit, LegendaryWeapon, Achievement } from '@/types';

export class CollectionRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchCollectiblesCatalog() {
    const { data, error } = await this.supabase
      .from('collectibles_catalog')
      .select('*')
      .order('type', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async fetchPlayerUnlocks(userId: string) {
    const { data, error } = await this.supabase
      .from('player_unlocks')
      .select('*')
      .eq('player_id', userId);

    if (error) throw error;
    return data || [];
  }

  async addPlayerUnlock(userId: string, collectibleId: string, obtainedDate?: string) {
    const { error } = await this.supabase
      .from('player_unlocks')
      .upsert({
        player_id: userId,
        collectible_id: collectibleId,
        obtained_date: obtainedDate || new Date().toISOString().split('T')[0]
      }, {
        onConflict: 'player_id,collectible_id'
      });

    if (error) throw error;
  }
}
