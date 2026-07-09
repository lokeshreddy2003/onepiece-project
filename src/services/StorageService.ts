'use client';

export class StorageService {
  /**
   * Reads a key from localStorage. Returns defaultValue if missing or parse fails.
   */
  static get<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch (e) {
      console.warn(`[StorageService] Failed to read key "${key}":`, e);
      return defaultValue;
    }
  }

  /**
   * Writes a key to localStorage.
   */
  static set<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`[StorageService] Failed to set key "${key}":`, e);
    }
  }

  /**
   * Removes a key from localStorage.
   */
  static remove(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      console.warn(`[StorageService] Failed to remove key "${key}":`, e);
    }
  }

  /**
   * Clears all localStorage.
   */
  static clear(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.clear();
    } catch (e) {
      console.warn(`[StorageService] Failed to clear storage:`, e);
    }
  }
}
