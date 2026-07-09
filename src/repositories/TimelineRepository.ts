import type { SupabaseClient } from '@supabase/supabase-js';
import type { Island } from '@/types';

export class TimelineRepository {
  constructor(private supabase: SupabaseClient) {}

  async fetchIslandsCatalog(): Promise<Island[]> {
    const { data, error } = await this.supabase
      .from('islands_catalog')
      .select('*')
      .order('xp_requirement', { ascending: true });

    if (error) throw error;
    return (data || []).map(r => ({
      name: r.name,
      description: r.description,
      arcSummary: r.arc_summary,
      unlocked: false, // Override from player progress mappings
      isCurrent: false, // Override from player progress mappings
      completed: false, // Override from player progress mappings
      xpRequirement: r.xp_requirement,
      levelRequirement: r.level_requirement,
      hakiRequirements: {
        Observation: r.obs_haki_requirement,
        Armament: r.arm_haki_requirement,
        Conqueror: r.conq_haki_requirement
      },
      rewardType: r.reward_type as any,
      rewardName: r.reward_name,
      reward: r.default_reward_icon,
      bossBattle: {
        name: r.boss_name,
        description: r.boss_description,
        objective: r.boss_objective,
        targetValue: r.boss_target_value,
        currentProgress: 0, // Override from player progress mappings
        completed: false, // Override from player progress mappings
        rewardXP: r.boss_reward_xp,
        difficulty: r.boss_difficulty as any
      }
    }));
  }
}
