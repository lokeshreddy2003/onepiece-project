import type { PlayerProfile, Mission, Island, Goal, LifeVision } from '@/types';
import { QuoteService } from './QuoteService';
import { WeatherService } from './WeatherService';
import { RecommendationService } from './RecommendationService';
import { GoalRecommendationService } from './GoalRecommendationService';
import { VisionService } from './VisionService';
import { PirateKingService } from './PirateKingService';

export interface DailyBriefingData {
  playerName: string;
  currentIsland: string;
  currentSaga: string;
  currentBossName: string;
  recommendedMissions: Mission[];
  hakiFocus: string;
  bounty: number;
  completedIslandsCount: number;
  totalIslandsCount: number;
  motivationalQuote: string;
  weatherForecast: string;
  upcomingReward: string;
  streak: number;
  pirateKingProgress: number;
  recommendations: string[];
  topVisionName: string | null;
  topVisionProgress: number;
}

export class DailyBriefingService {
  /**
   * Compiles complete briefing details for the captain startup overlay.
   * Vision-powered recommendations are prioritised when visions exist.
   */
  static getBriefingData(
    player: PlayerProfile,
    missions: Mission[],
    islands: Island[],
    goals: Goal[],
    visions: LifeVision[] = []
  ): DailyBriefingData {
    const quote = QuoteService.getDailyQuote();
    const weather = WeatherService.getDailyForecast();
    const pkProgress = PirateKingService.calculateProgress(player, islands, player.pirateKingWeights);

    // Build recommendations — prefer vision-powered if visions exist
    const activeVisions = visions.filter(v => v.status === 'Active');
    let recommendations: string[];
    if (activeVisions.length > 0) {
      const visionRecs = GoalRecommendationService.summarize(activeVisions, goals, 3);
      const hakiRecs = RecommendationService.getRecommendations(player, missions, goals);
      // Merge: vision recs first, then haki recs (deduplicated by prefix)
      recommendations = [...visionRecs, ...hakiRecs].slice(0, 4);
    } else {
      recommendations = RecommendationService.getRecommendations(player, missions, goals);
    }

    // Current island details
    const activeIsland = islands.find(i => i.isCurrent) || islands[0];

    // Current saga
    const currentSagaObj = player.sagas?.find(s => s.islands.includes(activeIsland?.name));
    const currentSaga = currentSagaObj ? currentSagaObj.name : 'Grand Line Voyage';

    // Recommended missions — prefer tasks linked to top-priority vision's goals
    const topVision = VisionService.topPriorityVision(activeVisions);
    let recommendedMissions: Mission[];
    if (topVision) {
      const visionGoalIds = new Set(topVision.goalIds);
      const visionGoals = goals.filter(g => visionGoalIds.has(g.id));
      const visionTaskIds = new Set(
        visionGoals.flatMap(g => g.milestones.flatMap(m => m.taskIds))
      );
      const visionTasks = missions.filter(m => !m.completed && visionTaskIds.has(m.id));
      const otherPending = missions.filter(m => !m.completed && !visionTaskIds.has(m.id));
      recommendedMissions = [...visionTasks, ...otherPending].slice(0, 3);
    } else {
      recommendedMissions = missions.filter(m => !m.completed).slice(0, 3);
    }

    // Lowest Haki label
    const hakiList = player.haki || [];
    const obs = hakiList.find(h => h.name === 'Observation')?.level ?? 1;
    const arm = hakiList.find(h => h.name === 'Armament')?.level ?? 1;
    const conq = hakiList.find(h => h.name === 'Conqueror')?.level ?? 1;
    let hakiFocus = 'Observation Haki';
    if (arm < obs && arm < conq) hakiFocus = 'Armament Haki';
    else if (conq < obs && conq < arm) hakiFocus = 'Conqueror Haki';

    // Upcoming reward
    const upcomingReward = activeIsland?.rewardName || 'Going Merry Flagship';

    // Top vision summary
    const topVisionWithProgress = topVision
      ? VisionService.recalculateProgress([topVision], goals)[0]
      : null;

    return {
      playerName: player.name,
      currentIsland: activeIsland?.name || 'Foosha Village',
      currentSaga,
      currentBossName: activeIsland?.bossBattle?.name || 'Local bandit',
      recommendedMissions,
      hakiFocus,
      bounty: player.bounty,
      completedIslandsCount: islands.filter(i => i.completed).length,
      totalIslandsCount: islands.length,
      motivationalQuote: quote,
      weatherForecast: weather,
      upcomingReward,
      streak: player.streak || 0,
      pirateKingProgress: pkProgress,
      recommendations,
      topVisionName: topVisionWithProgress?.name ?? null,
      topVisionProgress: topVisionWithProgress?.progressPercent ?? 0,
    };
  }
}
