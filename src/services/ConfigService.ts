'use client';
import { StorageService } from './StorageService';

export interface GameplayConfig {
  xp: {
    easy: number;
    medium: number;
    hard: number;
    boss: number;
  };
  level: {
    baseXP: number;
    growthMultiplier: number;
    maxLevel: number;
  };
  haki: {
    observationMultiplier: number;
    armamentMultiplier: number;
    conquerorMultiplier: number;
    rewardMultiplier: number;
  };
  bounty: {
    baseMultiplier: number;
    growthCurve: number; // 1.0 = linear, higher = exponential growth
  };
  customRewards: Array<{
    id: string;
    name: string;
    type: 'Devil Fruit' | 'Weapon' | 'Achievement' | 'Title';
    unlockCondition: string;
    description: string;
    icon: string;
    unlocked: boolean;
  }>;
}

const DEFAULT_CONFIG: GameplayConfig = {
  xp: {
    easy: 30,
    medium: 40,
    hard: 80,
    boss: 150,
  },
  level: {
    baseXP: 1000,
    growthMultiplier: 1.5,
    maxLevel: 100,
  },
  haki: {
    observationMultiplier: 1.0,
    armamentMultiplier: 1.0,
    conquerorMultiplier: 1.0,
    rewardMultiplier: 1.0,
  },
  bounty: {
    baseMultiplier: 125000,
    growthCurve: 1.0,
  },
  customRewards: [
    {
      id: 'r1',
      name: 'Flame-Flame Fruit',
      type: 'Devil Fruit',
      unlockCondition: 'Defeat procrastination boss',
      description: 'Control fire. Logia category.',
      icon: '🔥',
      unlocked: false,
    },
    {
      id: 'r2',
      name: 'Wado Ichimonji',
      type: 'Weapon',
      unlockCondition: 'Reach Level 20',
      description: 'Zoro\'s beloved Meito sword.',
      icon: '⚔️',
      unlocked: false,
    },
  ],
};

export class ConfigService {
  private static readonly STORAGE_KEY = 'lrpg_gameplay_config';

  /**
   * Reads gameplay configuration from storage, falling back to defaults.
   */
  static getConfig(): GameplayConfig {
    return StorageService.get<GameplayConfig>(this.STORAGE_KEY, DEFAULT_CONFIG);
  }

  /**
   * Saves updated gameplay configuration.
   */
  static saveConfig(config: GameplayConfig): void {
    StorageService.set(this.STORAGE_KEY, config);
  }

  /**
   * Merges changes into the current configuration.
   */
  static updateConfig(patch: Partial<GameplayConfig>): GameplayConfig {
    const current = this.getConfig();
    const next = { ...current, ...patch };
    this.saveConfig(next);
    return next;
  }

  /**
   * Restores default canon configurations.
   */
  static restoreDefaults(): GameplayConfig {
    this.saveConfig(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
  }
}
