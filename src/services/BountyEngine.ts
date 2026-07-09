import { ConfigService } from './ConfigService';

/**
 * Bounty Engine
 * Calculates player bounty mathematically using configurations from ConfigService.
 */
export class BountyEngine {
  /**
   * Calculates the bounty value mathematically from lifetime XP, base multiplier, and growth curve.
   */
  static calculateBounty(lifetimeXP: number): number {
    const config = ConfigService.getConfig().bounty;
    
    // Bounty = baseMultiplier * (lifetimeXP ^ growthCurve)
    return Math.max(0, Math.floor(config.baseMultiplier * Math.pow(lifetimeXP, config.growthCurve)));
  }
}
