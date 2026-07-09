import type { Mission } from '@/types';

export class TaskEngine {
  /**
   * Validates a mission data object.
   */
  static validate(m: Partial<Mission>): boolean {
    if (!m.title || m.title.trim() === '') return false;
    if (typeof m.xp !== 'number' || m.xp < 0) return false;
    return true;
  }

  /**
   * Checks if repeat resets are needed based on comparing a last-checked date with the current date.
   * Returns the updated missions list, a flag if reset occurred, and the next checked timestamp.
   */
  static checkAndResetRepeatable(
    missions: Mission[],
    lastCheckedISO: string | undefined
  ): {
    missions: Mission[];
    resetPerformed: boolean;
    nextCheckedISO: string;
  } {
    const now = new Date();
    const nextCheckedISO = now.toISOString();

    if (!lastCheckedISO) {
      // First startup or date not initialized, simply save today's date
      return { missions, resetPerformed: false, nextCheckedISO };
    }

    const last = new Date(lastCheckedISO);

    // Daily Reset: different calendar day
    const isDifferentDay =
      now.getFullYear() !== last.getFullYear() ||
      now.getMonth() !== last.getMonth() ||
      now.getDate() !== last.getDate();

    // Weekly Reset: different week number
    const getWeekNumber = (d: Date) => {
      const startOfYear = new Date(d.getFullYear(), 0, 1);
      const pastDays = (d.getTime() - startOfYear.getTime()) / 86400000;
      return Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);
    };
    const isDifferentWeek =
      now.getFullYear() !== last.getFullYear() ||
      getWeekNumber(now) !== getWeekNumber(last);

    // Monthly Reset: different month
    const isDifferentMonth =
      now.getFullYear() !== last.getFullYear() ||
      now.getMonth() !== last.getMonth();

    if (!isDifferentDay && !isDifferentWeek && !isDifferentMonth) {
      return { missions, resetPerformed: false, nextCheckedISO };
    }

    const updatedMissions = missions.map(m => {
      let completed = m.completed;
      if (m.repeat === 'Daily' && isDifferentDay) {
        completed = false;
      } else if (m.repeat === 'Weekly' && isDifferentWeek) {
        completed = false;
      } else if (m.repeat === 'Monthly' && isDifferentMonth) {
        completed = false;
      }
      return { ...m, completed };
    });

    return {
      missions: updatedMissions,
      resetPerformed: true,
      nextCheckedISO,
    };
  }
}
