import type {
  TimeEntry,
  StorageSchema,
  ExportData
} from '$lib/types';
import {
  OverlapError,
  ActiveEntryExistsError,
  NotFoundError,
  IncompatibleVersionError
} from '$lib/types';

const STORAGE_KEY = 'clockinho_data';
const CURRENT_VERSION = 1;

/**
 * Generate UUID v4
 */
function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Get local date string (YYYY-MM-DD) from ISO timestamp
 */
function getLocalDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-CA'); // Returns YYYY-MM-DD
}

/**
 * Check if two entries overlap
 */
function entriesOverlap(a: TimeEntry, b: TimeEntry): boolean {
  const aStart = new Date(a.startTime).getTime();
  const aEnd = a.endTime ? new Date(a.endTime).getTime() : Date.now();
  const bStart = new Date(b.startTime).getTime();
  const bEnd = b.endTime ? new Date(b.endTime).getTime() : Date.now();

  return aStart < bEnd && aEnd > bStart;
}

/**
 * Get storage data with defaults
 */
async function getData(): Promise<StorageSchema> {
  // Only use chrome.storage in actual extension context
  if (typeof chrome !== 'undefined' && chrome.storage?.local && chrome.runtime?.id) {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    return result[STORAGE_KEY] || { entries: [], version: CURRENT_VERSION };
  }
  // Fallback to localStorage for development/web
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : { entries: [], version: CURRENT_VERSION };
}

/**
 * Save storage data
 */
async function setData(data: StorageSchema): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.storage?.local && chrome.runtime?.id) {
    await chrome.storage.local.set({ [STORAGE_KEY]: data });
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}

/**
 * Storage service following storage-api.md contract
 */
export const storageService = {
  /**
   * Get all entries sorted by startTime descending (newest first)
   */
  async getEntries(): Promise<TimeEntry[]> {
    const data = await getData();
    return [...data.entries].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  },

  /**
   * Get entries for a specific date (YYYY-MM-DD format)
   */
  async getEntriesByDate(date: string): Promise<TimeEntry[]> {
    const data = await getData();
    return data.entries
      .filter((entry) => getLocalDate(entry.startTime) === date)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  },

  /**
   * Get currently active entry (if any)
   */
  async getActiveEntry(): Promise<TimeEntry | null> {
    const data = await getData();
    return data.entries.find((entry) => entry.status === 'active') || null;
  },

  /**
   * Create a new entry
   */
  async createEntry(
    entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<TimeEntry> {
    const data = await getData();
    const now = new Date().toISOString();

    // Check for active entry if creating an active entry
    if (entry.status === 'active') {
      const existingActive = data.entries.find((e) => e.status === 'active');
      if (existingActive) {
        throw new ActiveEntryExistsError(
          'Cannot create active entry: one already exists',
          existingActive
        );
      }
    }

    const newEntry: TimeEntry = {
      ...entry,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    };

    // Check for overlaps
    for (const existing of data.entries) {
      if (entriesOverlap(newEntry, existing)) {
        throw new OverlapError('Entry overlaps with existing entry', existing);
      }
    }

    data.entries.push(newEntry);
    await setData(data);
    return newEntry;
  },

  /**
   * Update an existing entry
   */
  async updateEntry(id: string, updates: Partial<TimeEntry>): Promise<TimeEntry> {
    const data = await getData();
    const index = data.entries.findIndex((e) => e.id === id);

    if (index === -1) {
      throw new NotFoundError(`Entry not found: ${id}`, id);
    }

    const updated: TimeEntry = {
      ...data.entries[index],
      ...updates,
      id, // Preserve id
      createdAt: data.entries[index].createdAt, // Preserve createdAt
      updatedAt: new Date().toISOString()
    };

    // Check for overlaps with other entries
    for (let i = 0; i < data.entries.length; i++) {
      if (i !== index && entriesOverlap(updated, data.entries[i])) {
        throw new OverlapError('Updated entry would overlap with existing entry', data.entries[i]);
      }
    }

    data.entries[index] = updated;
    await setData(data);
    return updated;
  },

  /**
   * Delete an entry
   */
  async deleteEntry(id: string): Promise<void> {
    const data = await getData();
    const index = data.entries.findIndex((e) => e.id === id);

    if (index === -1) {
      throw new NotFoundError(`Entry not found: ${id}`, id);
    }

    data.entries.splice(index, 1);
    await setData(data);
  },

  /**
   * Export all data
   */
  async exportAll(): Promise<ExportData> {
    const data = await getData();
    const exportedAt = new Date().toISOString();

    // Update exportedAt timestamp
    data.exportedAt = exportedAt;
    await setData(data);

    return {
      version: 1,
      exportedAt,
      entries: data.entries
    };
  },

  /**
   * Import data (replaces existing)
   */
  async importAll(importData: ExportData): Promise<void> {
    if (importData.version !== CURRENT_VERSION) {
      throw new IncompatibleVersionError(
        `Incompatible version: expected ${CURRENT_VERSION}, got ${importData.version}`,
        CURRENT_VERSION,
        importData.version
      );
    }

    await setData({
      entries: importData.entries,
      version: CURRENT_VERSION,
      exportedAt: importData.exportedAt
    });
  },

  /**
   * Merge import data with existing (replaces entire days that have imported data)
   * - Days in import data: completely replaced with imported entries
   * - Days not in import data: kept as-is
   */
  async mergeImport(importData: ExportData): Promise<{ added: number; replaced: number; daysAffected: number }> {
    if (importData.version !== CURRENT_VERSION) {
      throw new IncompatibleVersionError(
        `Incompatible version: expected ${CURRENT_VERSION}, got ${importData.version}`,
        CURRENT_VERSION,
        importData.version
      );
    }

    const data = await getData();

    // Get all unique days from import data
    const importDays = new Set<string>();
    for (const entry of importData.entries) {
      importDays.add(getLocalDate(entry.startTime));
    }

    // Keep existing entries that are NOT on days being imported
    const keptEntries = data.entries.filter(
      entry => !importDays.has(getLocalDate(entry.startTime))
    );

    // Count stats
    const replacedEntries = data.entries.length - keptEntries.length;
    const addedEntries = importData.entries.length;

    // Merge: kept entries + all imported entries
    data.entries = [...keptEntries, ...importData.entries];
    await setData(data);

    return {
      added: addedEntries,
      replaced: replacedEntries,
      daysAffected: importDays.size
    };
  },

  /**
   * Clear all data
   */
  async clearAll(): Promise<void> {
    await setData({ entries: [], version: CURRENT_VERSION });
  },

  /**
   * Get schema version
   */
  async getVersion(): Promise<number> {
    const data = await getData();
    return data.version;
  },

  /**
   * Run migrations if needed
   */
  async migrate(): Promise<void> {
    const data = await getData();
    if (data.version < CURRENT_VERSION) {
      // Add migration logic here when needed
      data.version = CURRENT_VERSION;
      await setData(data);
    }
  },

  /**
   * Get storage quota info (Chrome extension only)
   * Returns usage percentage and warning if approaching limit
   */
  async getStorageQuota(): Promise<{ usedBytes: number; quotaBytes: number; percentage: number; warning: boolean }> {
    const QUOTA_BYTES = 5 * 1024 * 1024; // 5MB chrome.storage.local limit
    const WARNING_THRESHOLD = 0.8; // Warn at 80%

    if (typeof chrome !== 'undefined' && chrome.storage?.local?.getBytesInUse) {
      const usedBytes = await chrome.storage.local.getBytesInUse(STORAGE_KEY);
      const percentage = usedBytes / QUOTA_BYTES;
      return {
        usedBytes,
        quotaBytes: QUOTA_BYTES,
        percentage,
        warning: percentage >= WARNING_THRESHOLD
      };
    }

    // Fallback for localStorage (estimate)
    const data = localStorage.getItem(STORAGE_KEY) || '';
    const usedBytes = new Blob([data]).size;
    const percentage = usedBytes / QUOTA_BYTES;
    return {
      usedBytes,
      quotaBytes: QUOTA_BYTES,
      percentage,
      warning: percentage >= WARNING_THRESHOLD
    };
  }
};
