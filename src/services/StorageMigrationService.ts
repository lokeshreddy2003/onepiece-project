import { StorageService } from './StorageService';
import type { PlayerProfile, Mission, Goal, LifeVision, WeeklyBoss, LogEntry, Habit } from '@/types';

export interface MigrationSummary {
  performed: boolean;
  missionsMigrated: number;
  goalsMigrated: number;
  milestonesMigrated: number;
  visionsMigrated: number;
  bossesMigrated: number;
  logsMigrated: number;
  habitsMigrated: number;
  unlocksMigrated: number;
}

export class StorageMigrationService {
  static async checkAndMigrate(userId: string, repos: any): Promise<MigrationSummary | null> {
    // 1. Detect if any legacy localStorage data exists
    const localProfile = StorageService.get<PlayerProfile | null>('lrpg_player_profile', null);
    const localMissions = StorageService.get<Mission[]>('lrpg_missions', []);
    const localBosses = StorageService.get<WeeklyBoss[]>('lrpg_bosses', []);
    const localLog = StorageService.get<LogEntry[]>('lrpg_log', []);
    const localGoals = StorageService.get<Goal[]>('lrpg_goals', []);
    const localHabits = StorageService.get<Habit[]>('lrpg_habits', []);
    const localVisions = StorageService.get<LifeVision[]>('lrpg_visions', []);

    const hasData = !!(
      localProfile ||
      localMissions.length > 0 ||
      localBosses.length > 0 ||
      localLog.length > 0 ||
      localGoals.length > 0 ||
      localHabits.length > 0 ||
      localVisions.length > 0
    );

    if (!hasData) {
      return null;
    }

    console.log('[StorageMigrationService] Legacy data detected. Beginning cloud migration...');

    const summary: MigrationSummary = {
      performed: true,
      missionsMigrated: 0,
      goalsMigrated: 0,
      milestonesMigrated: 0,
      visionsMigrated: 0,
      bossesMigrated: 0,
      logsMigrated: 0,
      habitsMigrated: 0,
      unlocksMigrated: 0
    };

    // 2. Fetch existing database entries to prevent duplicate imports
    const [
      dbMissions,
      dbGoals,
      dbVisions,
      dbBosses,
      dbLogs,
      dbHabits,
      dbUnlocks,
      catalogItems
    ] = await Promise.all([
      repos.task.fetchMissions(userId),
      repos.goal.fetchGoals(userId),
      repos.goal.fetchVisions(userId),
      repos.journey.fetchWeeklyBosses(userId),
      repos.player.fetchLogs(userId),
      repos.task.fetchHabits(userId),
      repos.collection.fetchPlayerUnlocks(userId),
      repos.collection.fetchCollectiblesCatalog()
    ]);

    const dbMissionIds = new Set(dbMissions.map((m: any) => m.id));
    const dbGoalIds = new Set(dbGoals.map((g: any) => g.id));
    const dbVisionIds = new Set(dbVisions.map((v: any) => v.id));
    const dbBossIds = new Set(dbBosses.map((b: any) => b.id));
    const dbLogIds = new Set(dbLogs.map((l: any) => l.id));
    const dbHabitIds = new Set(dbHabits.map((h: any) => h.id));
    const dbUnlockCollectibleIds = new Set(dbUnlocks.map((u: any) => u.collectible_id));

    // 3. Migrate Player Profile & Settings
    if (localProfile) {
      await Promise.all([
        repos.player.updateProfile(userId, {
          name: localProfile.name,
          active_title: localProfile.title,
          crew_name: localProfile.crewName,
          level: localProfile.level,
          total_xp: localProfile.totalXP,
          next_level_xp: localProfile.nextLevelXP,
          cumulative_xp: localProfile.cumulativeXP,
          bounty: localProfile.bounty,
          streak: localProfile.streak,
          next_goal: localProfile.nextGoal,
          crew_rank: localProfile.crewRank,
          active_ship: localProfile.activeShip,
          profile_photo: localProfile.profilePhoto
        }),
        repos.settings.updateSettings(userId, {
          theme_mode: localProfile.settings?.themeMode || 'dark',
          email_alerts: localProfile.settings?.emailAlerts ?? true,
          push_alerts: localProfile.settings?.pushAlerts ?? false,
          daily_briefing_enabled: localProfile.settings?.dailyBriefingEnabled ?? true,
          last_briefing_shown_date: localProfile.settings?.lastBriefingShownDate || null
        })
      ]);

      // Sync local chronicle logs if they exist
      if (localProfile.chronicle && localProfile.chronicle.length > 0) {
        const dbChronicle = await repos.player.fetchChronicle(userId);
        const dbChronicleTitles = new Set(dbChronicle.map((c: any) => c.title));
        await Promise.all(
          localProfile.chronicle
            .filter((c: any) => !dbChronicleTitles.has(c.title))
            .map((c: any) => repos.player.addChronicle(userId, c))
        );
      }

      // Collect unlocks from profile
      const localFruits = localProfile.collections?.devilFruits || [];
      const localWeapons = localProfile.collections?.weapons || [];
      const localAchievements = localProfile.collections?.achievements || [];

      const unlockedCollectibleNames = new Set([
        ...localFruits.filter((f: any) => !f.locked).map((f: any) => f.name),
        ...localWeapons.filter((w: any) => !w.locked).map((w: any) => w.name),
        ...localAchievements.filter((a: any) => a.unlocked || a.progress === 100).map((a: any) => a.title)
      ]);

      // Map names to catalog IDs and sync
      const unlocksToInsert = catalogItems.filter(
        (item: any) => unlockedCollectibleNames.has(item.name) && !dbUnlockCollectibleIds.has(item.id)
      );

      await Promise.all(
        unlocksToInsert.map((item: any) => repos.collection.addPlayerUnlock(userId, item.id))
      );
      summary.unlocksMigrated = unlocksToInsert.length;
    }

    // 4. Migrate Visions
    const visionsToImport = localVisions.filter(v => !dbVisionIds.has(v.id));
    await Promise.all(
      visionsToImport.map(vision => repos.goal.addVision(userId, vision))
    );
    summary.visionsMigrated = visionsToImport.length;

    // 5. Migrate Goals & Milestones
    const goalsToImport = localGoals.filter(g => !dbGoalIds.has(g.id));
    for (const goal of goalsToImport) {
      await repos.goal.addGoal(userId, goal);
      summary.goalsMigrated++;

      // Sync milestones for this goal
      const milestones = goal.milestones || [];
      await Promise.all(
        milestones.map(async milestone => {
          await repos.goal.addMilestone(milestone);
          summary.milestonesMigrated++;
        })
      );
    }

    // 6. Migrate Missions
    const missionsToImport = localMissions.filter(m => !dbMissionIds.has(m.id));
    await Promise.all(
      missionsToImport.map(mission => repos.task.addMission(userId, mission))
    );
    summary.missionsMigrated = missionsToImport.length;

    // 7. Migrate Habits
    const habitsToImport = localHabits.filter(h => !dbHabitIds.has(h.id));
    await Promise.all(
      habitsToImport.map(habit => repos.task.addHabit(userId, habit))
    );
    summary.habitsMigrated = habitsToImport.length;

    // 8. Migrate Weekly Bosses
    const bossesToImport = localBosses.filter(b => !dbBossIds.has(b.id));
    await Promise.all(
      bossesToImport.map(boss => repos.journey.addWeeklyBoss(userId, boss))
    );
    summary.bossesMigrated = bossesToImport.length;

    // 9. Migrate Journal Logs
    const logsToImport = localLog.filter(l => !dbLogIds.has(l.id));
    await Promise.all(
      logsToImport.map(log => repos.player.addLog(userId, log))
    );
    summary.logsMigrated = logsToImport.length;

    // 10. Clear localStorage strictly after successful migration completes
    StorageService.remove('lrpg_player_profile');
    StorageService.remove('lrpg_missions');
    StorageService.remove('lrpg_bosses');
    StorageService.remove('lrpg_log');
    StorageService.remove('lrpg_goals');
    StorageService.remove('lrpg_habits');
    StorageService.remove('lrpg_visions');
    StorageService.remove('lrpg_last_reset_checked');

    console.log('[StorageMigrationService] Migration complete. Browser cache cleaned.');
    return summary;
  }
}
