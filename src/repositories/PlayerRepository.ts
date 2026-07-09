import type { SupabaseClient } from '@supabase/supabase-js';
import type { PlayerProfile, LogEntry, ChronicleEntry } from '@/types';

export class PlayerRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('players')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  }

  async fetchHakiSkills(userId: string) {
    const { data, error } = await this.supabase
      .from('haki_skills')
      .select('*')
      .eq('player_id', userId);

    if (error) throw error;
    return data || [];
  }


  async updateProfile(userId: string, patch: any) {
    const { error } = await this.supabase
      .from('players')
      .update(patch)
      .eq('id', userId);

    if (error) throw error;
  }

  async uploadPhoto(userId: string, file: File) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await this.supabase.storage
      .from('profile_photos')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = this.supabase.storage
      .from('profile_photos')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async fetchLogs(userId: string): Promise<LogEntry[]> {
    const { data, error } = await this.supabase
      .from('log_entries')
      .select('*')
      .eq('player_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return (data || []).map(r => ({
      id: r.id,
      date: r.date,
      type: r.type as any,
      title: r.title,
      content: r.content
    }));
  }

  async addLog(userId: string, entry: LogEntry) {
    const { error } = await this.supabase
      .from('log_entries')
      .insert({
        id: entry.id,
        player_id: userId,
        date: entry.date,
        type: entry.type,
        title: entry.title,
        content: entry.content
      });

    if (error) throw error;
  }

  async updateLog(userId: string, id: string, patch: Partial<LogEntry>) {
    const { error } = await this.supabase
      .from('log_entries')
      .update(patch)
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async deleteLog(userId: string, id: string) {
    const { error } = await this.supabase
      .from('log_entries')
      .delete()
      .eq('id', id)
      .eq('player_id', userId);

    if (error) throw error;
  }

  async fetchChronicle(userId: string): Promise<ChronicleEntry[]> {
    const { data, error } = await this.supabase
      .from('chronicle_entries')
      .select('*')
      .eq('player_id', userId)
      .order('event_timestamp', { ascending: false });

    if (error) throw error;
    return (data || []).map(r => ({
      id: r.id,
      timestamp: r.event_timestamp,
      type: r.event_type as any,
      title: r.title,
      description: r.description
    }));
  }

  async addChronicle(userId: string, entry: Omit<ChronicleEntry, 'id'>) {
    const { error } = await this.supabase
      .from('chronicle_entries')
      .insert({
        player_id: userId,
        event_type: entry.type,
        title: entry.title,
        description: entry.description
      });

    if (error) throw error;
  }
}
