import type { AppState, Mission, PlayerProfile, Milestone } from '@/types';
import { XPEngine } from './XPEngine';
import { HakiEngine } from './HakiEngine';
import { BountyEngine } from './BountyEngine';
import { JourneyService } from './JourneyService';
import { StatisticsEngine } from './StatisticsEngine';
import { RewardService } from './RewardService';
import { ChronicleService } from './ChronicleService';
import { SagaService } from './SagaService';
import { GoalService } from './GoalService';

export class EventPipeline {
  /**
   * Processes a task completion toggle and runs all progression systems.
   * Logs level ups, island unlocks, boss victories, saga completions, goals and rewards to the Captain's Chronicle.
   */
  static handleTaskToggle(
    state: AppState,
    missionId: string
  ): {
    state: AppState;
    newlyUnlockedIslandName: string | null;
    newCollectibleUnlocks: string[];
    newSagaCompletedName: string | null;
    newlyCompletedBossMilestone: Milestone | null;
  } {
    const missions = state.missions;
    const target = missions.find(m => String(m.id) === String(missionId));
    if (!target) return { state, newlyUnlockedIslandName: null, newCollectibleUnlocks: [], newSagaCompletedName: null, newlyCompletedBossMilestone: null };

    const isCompleting = !target.completed;
    const xpDelta = isCompleting ? target.xp : -target.xp;

    // 1. Update task completed status
    const nextMissions = missions.map(m =>
      String(m.id) === String(missionId) ? { ...m, completed: isCompleting, completedAt: isCompleting ? new Date().toISOString() : undefined } : m
    );

    // 2. XP & Level calculations
    const xpResult = XPEngine.addXP(
      state.player.level,
      state.player.totalXP,
      state.player.cumulativeXP,
      xpDelta
    );

    // 3. Haki progression update
    const nextHaki = HakiEngine.updateHakiList(state.player.haki, xpDelta, target.haki);

    // 4. Haki Reputation updates
    const nextReputation = StatisticsEngine.calculateReputation(nextHaki);

    // 5. Bounty update
    const nextBounty = BountyEngine.calculateBounty(xpResult.cumulativeXP);

    // Create intermediate player profile for journey evaluations
    let tempPlayer: PlayerProfile = {
      ...state.player,
      level: xpResult.level,
      totalXP: xpResult.totalXP,
      nextLevelXP: xpResult.nextLevelXP,
      cumulativeXP: xpResult.cumulativeXP,
      haki: nextHaki,
      reputation: nextReputation,
      bounty: nextBounty,
    };

    // Chronicle: Level Up Log
    if (isCompleting && xpResult.level > state.player.level) {
      tempPlayer = ChronicleService.logMilestone(
        tempPlayer,
        'level_up',
        `Reached Level ${xpResult.level}`,
        `Advanced to Captain Level ${xpResult.level} by accumulating combat experience on missions.`
      );
    }

    // 6. Journey Navigation progression (Level, Haki, and Boss Checks)
    const journeyResult = JourneyService.evaluateProgression(state.islands, tempPlayer);
    
    // Chronicle: Island Unlock Log
    if (journeyResult.newlyReachedIslandName) {
      tempPlayer = ChronicleService.logMilestone(
        tempPlayer,
        'island_unlock',
        `Discovered ${journeyResult.newlyReachedIslandName}`,
        `Charted a course and anchored the ship at the shores of ${journeyResult.newlyReachedIslandName}.`
      );
    }

    // Chronicle: Boss Victory Log (if completing a mission completes the current island boss)
    const currentIsland = journeyResult.islands.find(i => i.isCurrent);
    if (isCompleting && currentIsland && currentIsland.bossBattle.completed && !state.islands.find(i => i.name === currentIsland.name)?.bossBattle.completed) {
      tempPlayer = ChronicleService.logMilestone(
        tempPlayer,
        'boss_victory',
        `Defeated Boss: ${currentIsland.bossBattle.name}`,
        `Fought and triumphed over the arc boss at ${currentIsland.name}. Objective reached: ${currentIsland.bossBattle.objective}.`
      );
    }

    // Build final profile with correct current island stop
    let finalPlayerPreStats = {
      ...tempPlayer,
      currentIsland: journeyResult.newlyReachedIslandName || tempPlayer.currentIsland || 'Foosha Village',
    };

    // 7. Evaluate Saga Completions using SagaService
    const sagaResult = SagaService.evaluateSagaCompletions(finalPlayerPreStats, journeyResult.islands);
    let playerWithSaga = sagaResult.player;

    // 8. Evaluate Goal completions using GoalService
    const goalResult = GoalService.evaluateGoalProgression(state.goals || [], nextMissions, playerWithSaga);
    let playerWithGoals = goalResult.player;

    // 9. Recalculate statistics
    const nextStats = StatisticsEngine.recalculate(
      state.player.stats,
      nextMissions,
      playerWithGoals,
      nextHaki
    );

    let updatedPlayer: PlayerProfile = {
      ...playerWithGoals,
      stats: nextStats,
    };

    // 10. Run Reward Auto-Unlock Engine using RewardService
    const rewardResult = RewardService.evaluateAll(updatedPlayer, journeyResult.islands);
    updatedPlayer = rewardResult.player;

    // Chronicle: Reward Unlocks Logs
    if (isCompleting && rewardResult.newUnlocks.length > 0) {
      rewardResult.newUnlocks.forEach(unlockName => {
        updatedPlayer = ChronicleService.logMilestone(
          updatedPlayer,
          'reward_unlock',
          `Unlocked Reward: ${unlockName}`,
          `Added ${unlockName} to the Treasury Ledger. The crew celebrates this legendary find!`
        );
      });
    }

    const nextState: AppState = {
      ...state,
      missions: nextMissions,
      player: updatedPlayer,
      islands: journeyResult.islands,
      goals: goalResult.goals,
    };

    return {
      state: nextState,
      newlyUnlockedIslandName: journeyResult.newlyReachedIslandName,
      newCollectibleUnlocks: rewardResult.newUnlocks,
      newSagaCompletedName: sagaResult.newlyCompletedSaga ? sagaResult.newlyCompletedSaga.name : null,
      newlyCompletedBossMilestone: goalResult.newlyCompletedBossMilestone,
    };
  }

  /**
   * Recalculates stats after adding, deleting, or editing a task (non-completion delta).
   */
  static handleTaskCrud(state: AppState, nextMissions: Mission[]): AppState {
    const nextStats = StatisticsEngine.recalculate(
      state.player.stats,
      nextMissions,
      state.player,
      state.player.haki
    );

    let tempPlayer = {
      ...state.player,
      stats: nextStats
    };
    const rewardResult = RewardService.evaluateAll(tempPlayer, state.islands);
    tempPlayer = rewardResult.player;

    // Also recalculate goal percentages on CRUD (e.g. deleting a task shifts completed ratio)
    const goalResult = GoalService.evaluateGoalProgression(state.goals || [], nextMissions, tempPlayer);

    return {
      ...state,
      missions: nextMissions,
      player: goalResult.player,
      goals: goalResult.goals,
    };
  }
}
