import type { SupabaseClient } from '@supabase/supabase-js';

export interface CustomReward {
  id: string;
  name: string;
  type: 'Devil Fruit' | 'Weapon' | 'Achievement' | 'Title';
  unlockCondition: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export class RewardRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchCustomRewards(userId: string): Promise<CustomReward[]> {
    // Custom rewards are user-defined items inserted into collectibles_catalog
    // marked with category = 'Custom' and a user ID reference (e.g. stored in lore or mapped to user unlocks).
    // To match current behavior, we can query from collectibles_catalog where category = 'Custom'
    const { data, error } = await this.supabase
      .from('collectibles_catalog')
      .select('*')
      .eq('category', 'Custom');

    if (error) throw error;

    return (data || []).map(r => ({
      id: r.id,
      name: r.name,
      type: r.type as any,
      unlockCondition: r.unlock_condition,
      description: r.description,
      icon: r.default_icon,
      unlocked: false // Evaluated dynamically against player unlocks
    }));
  }

  async addCustomReward(userId: string, reward: CustomReward) {
    const { error } = await this.supabase
      .from('collectibles_catalog')
      .insert({
        id: reward.id,
        name: reward.name,
        type: reward.type,
        category: 'Custom',
        description: reward.description,
        unlock_condition: reward.unlockCondition,
        default_icon: reward.icon,
        rarity: 'Custom'
      });

    if (error) throw error;
  }

  async deleteCustomReward(userId: string, id: string) {
    const { error } = await this.supabase
      .from('collectibles_catalog')
      .delete()
      .eq('id', id)
      .eq('category', 'Custom');

    if (error) throw error;
  }
}
