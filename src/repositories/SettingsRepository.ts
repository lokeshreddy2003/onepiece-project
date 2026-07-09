import type { SupabaseClient } from '@supabase/supabase-js';

export class SettingsRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchSettings(userId: string) {
    const { data, error } = await this.supabase
      .from('player_settings')
      .select('*')
      .eq('player_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // Ignore not-found code, return null
    return data || null;
  }

  async updateSettings(userId: string, patch: any) {
    const { error } = await this.supabase
      .from('player_settings')
      .update(patch)
      .eq('player_id', userId);

    if (error) throw error;
  }
}
