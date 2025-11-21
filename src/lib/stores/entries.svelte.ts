import type { TimeEntry } from '$lib/types';
import { storageService } from '$lib/services/storage';

// Reactive state using Svelte 5 runes
let entries = $state<TimeEntry[]>([]);
let activeEntry = $state<TimeEntry | null>(null);
let loading = $state(true);
let error = $state<string | null>(null);

/**
 * Entries store with Svelte 5 runes
 */
export const entriesStore = {
  /** Get all entries */
  get entries() {
    return entries;
  },

  /** Get currently active entry */
  get activeEntry() {
    return activeEntry;
  },

  /** Get loading state */
  get loading() {
    return loading;
  },

  /** Get error state */
  get error() {
    return error;
  },

  /** Load entries from storage */
  async load() {
    loading = true;
    error = null;
    try {
      entries = await storageService.getEntries();
      activeEntry = await storageService.getActiveEntry();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to load entries';
    } finally {
      loading = false;
    }
  },

  /** Clock in - create new active entry */
  async clockIn() {
    error = null;
    try {
      const entry = await storageService.createEntry({
        startTime: new Date().toISOString(),
        endTime: null,
        status: 'active'
      });
      activeEntry = entry;
      entries = [entry, ...entries];
      return entry;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to clock in';
      throw e;
    }
  },

  /** Clock out - complete active entry */
  async clockOut() {
    if (!activeEntry) {
      error = 'No active entry to clock out';
      return null;
    }

    error = null;
    try {
      const updated = await storageService.updateEntry(activeEntry.id, {
        endTime: new Date().toISOString(),
        status: 'complete'
      });

      // Update local state
      const index = entries.findIndex((e) => e.id === updated.id);
      if (index >= 0) {
        entries[index] = updated;
        entries = [...entries]; // Trigger reactivity
      }
      activeEntry = null;
      return updated;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to clock out';
      throw e;
    }
  },

  /** Create manual entry */
  async createEntry(startTime: string, endTime: string | null, status: TimeEntry['status'] = 'complete') {
    error = null;
    try {
      const entry = await storageService.createEntry({
        startTime,
        endTime,
        status
      });
      entries = [entry, ...entries].sort(
        (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
      );
      if (status === 'active') {
        activeEntry = entry;
      }
      return entry;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to create entry';
      throw e;
    }
  },

  /** Update an entry */
  async updateEntry(id: string, updates: Partial<TimeEntry>) {
    error = null;
    try {
      const updated = await storageService.updateEntry(id, updates);
      const index = entries.findIndex((e) => e.id === id);
      if (index >= 0) {
        entries[index] = updated;
        entries = [...entries];
      }
      if (activeEntry?.id === id) {
        activeEntry = updated.status === 'active' ? updated : null;
      }
      return updated;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to update entry';
      throw e;
    }
  },

  /** Delete an entry */
  async deleteEntry(id: string) {
    error = null;
    try {
      await storageService.deleteEntry(id);
      entries = entries.filter((e) => e.id !== id);
      if (activeEntry?.id === id) {
        activeEntry = null;
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to delete entry';
      throw e;
    }
  },

  /** Clear error state */
  clearError() {
    error = null;
  }
};
