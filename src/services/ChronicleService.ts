import type { PlayerProfile, ChronicleEntry } from '@/types';

export class ChronicleService {
  /**
   * Appends a new chronological milestone entry to the captain's chronicle log.
   * Duplicates are prevented by checking title and type within a small timeframe.
   */
  static logMilestone(
    player: PlayerProfile,
    type: ChronicleEntry['type'],
    title: string,
    description: string
  ): PlayerProfile {
    const chronicle = player.chronicle || [];
    
    // Prevent duplicate logging of the same action within the same minute
    const now = new Date().toISOString();
    const isDuplicate = chronicle.some(entry => 
      entry.type === type && 
      entry.title === title &&
      new Date(now).getTime() - new Date(entry.timestamp).getTime() < 30000
    );
    if (isDuplicate) return player;

    const newEntry: ChronicleEntry = {
      id: crypto.randomUUID(),
      timestamp: now,
      type,
      title,
      description,
    };

    return {
      ...player,
      chronicle: [newEntry, ...chronicle],
    };
  }
}
