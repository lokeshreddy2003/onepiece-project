import type { LifeVision, Goal, Mission, PlayerProfile, HakiType, MissionCategory } from '@/types';
import { VisionService } from './VisionService';

// ─── Mission Suggestion Shape ─────────────────────────────────────────────────

export interface MissionSuggestion {
  title: string;
  description: string;
  category: MissionCategory;
  haki: HakiType;
  estimatedTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  reason: string;
  // Reserved for future AI integration
  source: 'rule-based' | 'ai';
}

// ─── Haki → Category mapping ─────────────────────────────────────────────────

const HAKI_CATEGORY_MAP: Record<HakiType, MissionCategory[]> = {
  Observation:  ['Knowledge', 'Discipline'],
  Armament:     ['Health', 'Discipline'],
  Conqueror:    ['Wealth', 'Social'],
};

// ─── Vision → Haki affinity ──────────────────────────────────────────────────

const VISION_HAKI_AFFINITY: Record<string, HakiType> = {
  Health:        'Armament',
  Career:        'Conqueror',
  Learning:      'Observation',
  Business:      'Conqueror',
  Finance:       'Conqueror',
  Relationships: 'Observation',
  Creativity:    'Observation',
  Travel:        'Armament',
  Custom:        'Observation',
};

// ─── Suggestion templates per vision category ─────────────────────────────────

const TEMPLATES: Record<string, Array<Omit<MissionSuggestion, 'reason' | 'source'>>> = {
  Health: [
    { title: 'Morning Training Session', description: '45-minute strength or cardio workout', category: 'Health', haki: 'Armament', estimatedTime: '45 mins', difficulty: 'Medium' },
    { title: 'Nutrition Tracking', description: 'Log today\'s meals and caloric intake', category: 'Health', haki: 'Observation', estimatedTime: '10 mins', difficulty: 'Easy' },
    { title: 'Cold Exposure Challenge', description: '3-minute cold shower for mental fortitude', category: 'Discipline', haki: 'Armament', estimatedTime: '10 mins', difficulty: 'Hard' },
  ],
  Career: [
    { title: 'Deep Work Sprint', description: '90-min focused block on highest-impact work task', category: 'Knowledge', haki: 'Observation', estimatedTime: '90 mins', difficulty: 'Hard' },
    { title: 'Network Outreach', description: 'Send one meaningful message to a professional contact', category: 'Social', haki: 'Conqueror', estimatedTime: '15 mins', difficulty: 'Easy' },
    { title: 'Portfolio Update', description: 'Add one new project or achievement to your portfolio', category: 'Knowledge', haki: 'Conqueror', estimatedTime: '30 mins', difficulty: 'Medium' },
  ],
  Learning: [
    { title: 'Study Block', description: '60-minute focused reading or course lesson', category: 'Knowledge', haki: 'Observation', estimatedTime: '60 mins', difficulty: 'Medium' },
    { title: 'Teach What You Learned', description: 'Write a brief summary or teach a concept to someone', category: 'Knowledge', haki: 'Observation', estimatedTime: '20 mins', difficulty: 'Easy' },
    { title: 'Build a Micro-Project', description: 'Apply today\'s lesson in a small hands-on project', category: 'Discipline', haki: 'Armament', estimatedTime: '60 mins', difficulty: 'Hard' },
  ],
  Business: [
    { title: 'Competitor Analysis', description: 'Study one competitor and document key differentiators', category: 'Knowledge', haki: 'Observation', estimatedTime: '30 mins', difficulty: 'Medium' },
    { title: 'Revenue Review', description: 'Audit last week\'s revenue metrics against targets', category: 'Wealth', haki: 'Conqueror', estimatedTime: '20 mins', difficulty: 'Easy' },
    { title: 'Strategic Planning Block', description: 'Map next 30-day business action plan', category: 'Discipline', haki: 'Conqueror', estimatedTime: '45 mins', difficulty: 'Hard' },
  ],
  Finance: [
    { title: 'Budget Reconciliation', description: 'Review and categorise all transactions from this week', category: 'Wealth', haki: 'Conqueror', estimatedTime: '20 mins', difficulty: 'Easy' },
    { title: 'Investment Research', description: 'Study one new investment vehicle or position for 30 minutes', category: 'Knowledge', haki: 'Observation', estimatedTime: '30 mins', difficulty: 'Medium' },
    { title: 'Net Worth Calculation', description: 'Update asset/liability ledger for current net worth', category: 'Wealth', haki: 'Conqueror', estimatedTime: '15 mins', difficulty: 'Easy' },
  ],
  Relationships: [
    { title: 'Meaningful Connection', description: 'Reach out to a friend or family member with genuine intent', category: 'Social', haki: 'Observation', estimatedTime: '20 mins', difficulty: 'Easy' },
    { title: 'Active Listening Practice', description: 'Have a focused, undistracted conversation for 30 minutes', category: 'Social', haki: 'Observation', estimatedTime: '30 mins', difficulty: 'Medium' },
    { title: 'Gratitude Message', description: 'Send a specific, heartfelt thank-you to someone in your life', category: 'Social', haki: 'Conqueror', estimatedTime: '10 mins', difficulty: 'Easy' },
  ],
  Creativity: [
    { title: 'Creative Output Session', description: '45 minutes of focused creative work — no judgment', category: 'Knowledge', haki: 'Observation', estimatedTime: '45 mins', difficulty: 'Medium' },
    { title: 'Idea Journal Entry', description: 'Write 10 new ideas in any domain freely', category: 'Knowledge', haki: 'Observation', estimatedTime: '15 mins', difficulty: 'Easy' },
    { title: 'Finish Something Small', description: 'Complete one creative work-in-progress today', category: 'Discipline', haki: 'Armament', estimatedTime: '60 mins', difficulty: 'Hard' },
  ],
  Travel: [
    { title: 'Destination Research', description: 'Research logistics and points of interest for next trip', category: 'Knowledge', haki: 'Observation', estimatedTime: '30 mins', difficulty: 'Easy' },
    { title: 'Travel Fund Contribution', description: 'Set aside a specific amount toward your travel budget', category: 'Wealth', haki: 'Conqueror', estimatedTime: '10 mins', difficulty: 'Easy' },
    { title: 'Cultural Study', description: 'Learn 10 phrases in the language of your next destination', category: 'Knowledge', haki: 'Observation', estimatedTime: '20 mins', difficulty: 'Medium' },
  ],
  Custom: [
    { title: 'Vision Alignment Check', description: 'Review your goals and confirm they still serve your vision', category: 'Discipline', haki: 'Observation', estimatedTime: '15 mins', difficulty: 'Easy' },
    { title: 'Deep Focus Block', description: '90-minute uninterrupted work toward your custom vision', category: 'Discipline', haki: 'Observation', estimatedTime: '90 mins', difficulty: 'Hard' },
  ],
};

// ─── MissionRecommendationService ─────────────────────────────────────────────

export class MissionRecommendationService {
  /**
   * Suggest missions based on active visions, current goals, Haki balance,
   * and existing missions (to avoid duplicating active tasks).
   *
   * Modular by design — the `source` field is reserved for future AI integration.
   */
  static suggest(
    visions: LifeVision[],
    goals: Goal[],
    player: PlayerProfile,
    existingMissions: Mission[],
    limit = 5
  ): MissionSuggestion[] {
    const topVision = VisionService.topPriorityVision(visions);
    if (!topVision) return this._fallbackSuggestions(player, limit);

    // Determine lowest Haki
    const hakiList = player.haki || [];
    const obs = hakiList.find(h => h.name === 'Observation')?.level ?? 1;
    const arm = hakiList.find(h => h.name === 'Armament')?.level ?? 1;
    const conq = hakiList.find(h => h.name === 'Conqueror')?.level ?? 1;
    const minVal = Math.min(obs, arm, conq);
    const lowestHaki: HakiType =
      obs === minVal ? 'Observation' : arm === minVal ? 'Armament' : 'Conqueror';

    // Prefer top vision category templates
    const category = topVision.category;
    const templates: Array<Omit<MissionSuggestion, 'reason' | 'source'>> =
      TEMPLATES[category] ?? TEMPLATES['Custom'];

    // Deduplicate against existing mission titles
    const existingTitles = new Set(existingMissions.map(m => m.title.toLowerCase()));

    const suggestions: MissionSuggestion[] = templates
      .filter(t => !existingTitles.has(t.title.toLowerCase()))
      .map(t => ({
        ...t,
        source: 'rule-based' as const,
        reason: `Supports your "${topVision.name}" vision${
          t.haki === lowestHaki ? ` and trains your weakest Haki (${lowestHaki})` : ''
        }.`,
      }));

    // If lowest-haki templates available from another category, add them
    const hakiCategories = HAKI_CATEGORY_MAP[lowestHaki];
    for (const [cat, catTemplates] of Object.entries(TEMPLATES)) {
      if (cat === category) continue;
      for (const t of catTemplates) {
        if (!hakiCategories.includes(t.category)) continue;
        if (existingTitles.has(t.title.toLowerCase())) continue;
        if (suggestions.length >= limit) break;
        suggestions.push({
          ...t,
          source: 'rule-based',
          reason: `Boosts your lowest Haki (${lowestHaki}) to accelerate your ${topVision.name} vision.`,
        });
      }
      if (suggestions.length >= limit) break;
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Fallback suggestions when no active vision is configured.
   */
  private static _fallbackSuggestions(_player: PlayerProfile, limit: number): MissionSuggestion[] {
    const suggestions: MissionSuggestion[] = [
      {
        title: 'Set a Life Vision',
        description: "Define your top life vision in the Captain's Command Room to unlock personalised mission suggestions.",
        category: 'Discipline' as const,
        haki: 'Conqueror' as const,
        estimatedTime: '10 mins',
        difficulty: 'Easy' as const,
        reason: "A captain without a destination finds no favourable winds.",
        source: 'rule-based' as const,
      },
    ];
    return suggestions.slice(0, limit);
  }
}
