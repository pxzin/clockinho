/**
 * Represents a single clock-in/out work period.
 */
export interface TimeEntry {
  /** UUID v4 */
  id: string;
  /** ISO 8601 UTC timestamp for start time */
  startTime: string;
  /** ISO 8601 UTC timestamp for end time, null if currently active */
  endTime: string | null;
  /** Entry status */
  status: 'complete' | 'incomplete' | 'active';
  /** ISO 8601 UTC timestamp when entry was created */
  createdAt: string;
  /** ISO 8601 UTC timestamp when entry was last updated */
  updatedAt: string;
}

/**
 * Computed aggregation of TimeEntry for a specific date.
 * Not stored directly - derived from TimeEntry[].
 */
export interface DailyRecord {
  /** Date in YYYY-MM-DD format (local timezone) */
  date: string;
  /** Entries for this day (by startTime local date) */
  entries: TimeEntry[];
  /** Sum of all entry durations in minutes */
  totalMinutes: number;
  /** True if any entry is 'incomplete' */
  hasIncomplete: boolean;
  /** True if any entry is 'active' */
  hasActive: boolean;
}

/**
 * Root structure stored in chrome.storage.local.
 */
export interface StorageSchema {
  /** All time entries */
  entries: TimeEntry[];
  /** User preferences */
  preferences?: UserPreferences;
  /** Schema version for migrations */
  version: number;
  /** Last JSON export timestamp */
  exportedAt?: string;
}

/**
 * JSON export format.
 */
export interface ExportData {
  version: 1;
  /** ISO 8601 timestamp of export */
  exportedAt: string;
  /** All time entries */
  entries: TimeEntry[];
}

/**
 * Form data for creating/editing entries.
 */
export interface EntryFormData {
  /** ISO 8601 start time */
  startTime: string;
  /** ISO 8601 end time or null */
  endTime: string | null;
}

// Storage error types
export class StorageError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
    this.name = 'StorageError';
  }
}

export class OverlapError extends StorageError {
  conflictingEntry: TimeEntry;
  constructor(message: string, conflictingEntry: TimeEntry) {
    super(message, 'OVERLAP');
    this.conflictingEntry = conflictingEntry;
    this.name = 'OverlapError';
  }
}

export class ActiveEntryExistsError extends StorageError {
  activeEntry: TimeEntry;
  constructor(message: string, activeEntry: TimeEntry) {
    super(message, 'ACTIVE_EXISTS');
    this.activeEntry = activeEntry;
    this.name = 'ActiveEntryExistsError';
  }
}

export class NotFoundError extends StorageError {
  entryId: string;
  constructor(message: string, entryId: string) {
    super(message, 'NOT_FOUND');
    this.entryId = entryId;
    this.name = 'NotFoundError';
  }
}

export class IncompatibleVersionError extends StorageError {
  expected: number;
  received: number;
  constructor(message: string, expected: number, received: number) {
    super(message, 'INCOMPATIBLE_VERSION');
    this.expected = expected;
    this.received = received;
    this.name = 'IncompatibleVersionError';
  }
}

/**
 * User configuration for theme and auto clock-in/out behavior.
 */
export interface UserPreferences {
  /** UI theme preference */
  theme: 'light' | 'dark' | 'system';
  /** Auto clock-in configuration */
  autoClockIn: {
    enabled: boolean;
    /** HH:MM format (local time), e.g., "09:00" */
    time: string | null;
    /** 0=Sunday, 1=Monday, ..., 6=Saturday */
    weekdays: number[];
  };
  /** Auto clock-out configuration */
  autoClockOut: {
    enabled: boolean;
    /** HH:MM format (local time), e.g., "18:00" */
    time: string | null;
  };
  /** Daily work target in minutes (default: 480 = 8 hours) */
  dailyTargetMinutes: number;
  /** Default break duration in minutes when no break entry exists (default: 60 = 1 hour) */
  defaultBreakMinutes: number;
}

/**
 * Default user preferences.
 */
export const defaultPreferences: UserPreferences = {
  theme: 'dark',
  autoClockIn: { enabled: false, time: null, weekdays: [1, 2, 3, 4, 5] },
  autoClockOut: { enabled: false, time: null },
  dailyTargetMinutes: 480, // 8 hours
  defaultBreakMinutes: 60 // 1 hour
};
