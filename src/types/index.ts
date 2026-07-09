export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Boss';
export type HakiType = 'Observation' | 'Armament' | 'Conqueror';
export type MissionCategory = 'Health' | 'Knowledge' | 'Discipline' | 'Wealth' | 'Social';
export type RepeatType = 'Daily' | 'Weekly' | 'Monthly';

export interface Mission {
  id: string;
  title: string;
  description?: string;
  xp: number;
  difficulty: Difficulty;
  estimatedTime: string;
  haki: HakiType;
  category: MissionCategory;
  repeat: RepeatType;
  completed: boolean;
  completedAt?: string;
  createdAt?: string;
  milestoneId?: string; // Phase 8: Optional link to a Milestone
}

export interface HakiSkill {
  name: HakiType;
  level: number;
  currentXP: number;
  nextLevelXP: number;
  description: string;
  currentTitle?: string;
  nextTitle?: string;
}

export interface CaptainStats {
  tasksCreated: number;
  tasksCompleted: number;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
  averageDailyXP: number;
  lastUpdated?: string;
}

export interface HakiReputation {
  observationRate: number;
  armamentRate: number;
  conquerorRate: number;
  dominantStyle: string;
}

export interface WeeklyBoss {
  id: string;
  name: string;
  description: string;
  completionRate: number;
  rewardXP: number;
  potentialUnlock: string;
  deadline?: string;
}

export interface IslandBoss {
  name: string;
  description: string;
  objective: string;
  targetValue: number;
  currentProgress: number;
  completed: boolean;
  rewardXP: number;
  difficulty: Difficulty;
  dueDate?: string;
}

export interface Island {
  name: string;
  description: string;
  arcSummary: string;
  unlocked: boolean;
  isCurrent: boolean;
  completed: boolean;
  xpRequirement: number;
  levelRequirement: number;
  hakiRequirements: {
    Observation: number;
    Armament: number;
    Conqueror: number;
  };
  rewardType: 'Weapon' | 'Devil Fruit' | 'Title' | 'Achievement' | 'Theme';
  rewardName: string;
  reward: string;
  bossBattle: IslandBoss;
  completionDate?: string;
  unlockDate?: string;
  previousIsland?: string;
  nextIsland?: string;
}

export interface DevilFruit {
  name: string;
  japaneseName: string;
  unlockCondition: string;
  locked: boolean;
  description: string;
  category: 'Paramecia' | 'Logia' | 'Zoan' | 'Ancient Zoan' | 'Mythical Zoan';
  obtainedDate?: string;
}

export interface LegendaryWeapon {
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Supreme';
  unlockCondition: string;
  locked: boolean;
  type: string;
  obtainedDate?: string;
  description?: string;
  swordGrade?: string;
  animeOwner?: string;
  lore?: string;
  image?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  badge: string;
  progress: number;
  unlocked: boolean;
  category: 'Journey' | 'Haki' | 'Discipline' | 'Reading' | 'Fitness' | 'Career' | 'Streaks' | 'Boss Battles';
}

export interface LogEntry {
  id: string;
  date: string;
  type: 'daily' | 'weekly' | 'monthly' | 'note';
  title: string;
  content: string;
}

export interface ToastState {
  title: string;
  message: string;
  visible: boolean;
}

// Chronicle Entry model
export interface ChronicleEntry {
  id: string;
  timestamp: string;
  type: 'level_up' | 'island_unlock' | 'reward_unlock' | 'boss_victory' | 'saga_complete' | 'crew_promotion' | 'achievement' | 'milestone_complete';
  title: string;
  description: string;
}

// Saga model
export interface Saga {
  name: string;
  islands: string[];
  rewardName: string;
  rewardType: 'Ship' | 'Title' | 'Cosmetic';
  completed: boolean;
  unlockedAt?: string;
}

// Pirate King weights model
export interface PirateKingWeights {
  levelWeight: number;
  journeyWeight: number;
  hakiWeight: number;
  collectionsWeight: number;
  achievementsWeight: number;
  bossesWeight: number;
  streakWeight: number;
}

// Phase 8: Milestone Model
export interface Milestone {
  id: string;
  goalId: string;
  name: string;
  description: string;
  completionRate: number; // dynamically calculated percentage
  taskIds: string[];      // Linked task IDs
  rewardName: string;
  status: 'Pending' | 'Completed';
  isBossBattle: boolean;
}

// Phase 8: Goal Model
export interface Goal {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'Active' | 'Completed' | 'On Hold';
  startDate: string;
  targetDate: string;
  progressPercent: number; // average of milestone completion percentages
  currentMilestoneId?: string;
  rewardName: string;
  icon: string;
  color: string;
  relatedHaki: HakiType;
  milestones: Milestone[];
  visionId?: string; // Phase 11: Links to LifeVision
}

// Unified Collections structure
export interface PlayerCollections {
  devilFruits: DevilFruit[];
  weapons: LegendaryWeapon[];
  achievements: Achievement[];
  unlockedTitles: any[];
}

export interface PlayerSettings {
  themeMode: string;
  emailAlerts: boolean;
  pushAlerts: boolean;
  dailyBriefingEnabled: boolean;
  lastBriefingShownDate?: string;
}

// Centralized Player Profile - Single Source of Truth
export interface PlayerProfile {
  name: string;
  title: string;
  crewName: string;
  level: number;
  totalXP: number;
  nextLevelXP: number;
  cumulativeXP: number;
  bounty: number;
  currentIsland: string;
  streak: number;
  nextGoal: string;
  haki: HakiSkill[];
  reputation: HakiReputation;
  stats: CaptainStats;
  collections: PlayerCollections;
  settings: PlayerSettings;
  profilePhoto: string | null;
  // Legacy & World building features
  chronicle: ChronicleEntry[];
  sagas: Saga[];
  pirateKingWeights: PirateKingWeights;
  crewRank: string;
  unlockedShips: string[];
  activeShip: string;
}

// Global Application State wraps PlayerProfile + collections list variables
export interface AppState {
  player: PlayerProfile;
  missions: Mission[];
  bosses: WeeklyBoss[];
  islands: Island[];
  logEntries: LogEntry[];
  lastResetChecked?: string;
  goals: Goal[]; // Phase 8: Goal tracking list
  habits: Habit[]; // Phase 10: Habit chain tracking
  visions: LifeVision[]; // Phase 11: Life Vision Engine
}

export interface CaptainProfile {
  name: string;
  level: number;
  totalXP: number;
  nextLevelXP: number;
  cumulativeXP: number;
  bounty: number;
  currentIsland: string;
  streak: number;
  title: string;
  nextGoal: string;
  crewName?: string;
  stats?: CaptainStats;
  chronicle?: ChronicleEntry[];
  sagas?: Saga[];
  pirateKingWeights?: PirateKingWeights;
  crewRank?: string;
  unlockedShips?: string[];
  activeShip?: string;
}

// ─── Phase 10: Habit Chain Models ─────────────────────────────────────────────

export interface Habit {
  id: string;            // matches Mission id for easy lookup
  missionId: string;
  missionTitle: string;
  chainLength: number;   // current consecutive days completed
  personalBest: number;  // highest chain ever reached
  lastCompletedDate?: string;  // ISO date YYYY-MM-DD
  shieldActive: boolean; // earned by completing all daily tasks in one day
  shieldUsedDate?: string;     // ISO date the shield was consumed
  totalCompletions: number;
  createdAt: string;
}

export interface HabitSnapshot {
  date: string;           // ISO date YYYY-MM-DD
  habitId: string;
  chainLengthAtDate: number;
  completedOnDay: boolean;
}

export interface StreakTier {
  minDays: number;
  maxDays: number | null;
  multiplier: number;
  title: string;
  color: string;
}

// ─── Phase 11: Life Vision Engine ─────────────────────────────────────────────

export type VisionCategory =
  | 'Health'
  | 'Career'
  | 'Learning'
  | 'Business'
  | 'Finance'
  | 'Relationships'
  | 'Creativity'
  | 'Travel'
  | 'Custom';

export interface LifeVision {
  id: string;
  name: string;
  description: string;
  category: VisionCategory;
  priority: number;      // 1 = highest priority
  status: 'Active' | 'Archived' | 'Completed';
  color: string;         // hex or CSS color token
  icon: string;          // emoji
  goalIds: string[];     // references to Goal.id
  progressPercent: number; // computed from linked goals' progressPercent
  createdAt: string;
  archivedAt?: string;
}
