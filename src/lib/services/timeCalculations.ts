import type { TimeEntry, DailyRecord } from '$lib/types';

/**
 * Calculate duration in minutes for a time entry
 */
export function calculateDuration(entry: TimeEntry): number {
  const start = new Date(entry.startTime).getTime();
  const end = entry.endTime ? new Date(entry.endTime).getTime() : Date.now();
  return Math.floor((end - start) / 60000);
}

/**
 * Calculate elapsed time in milliseconds for an active entry
 */
export function calculateElapsed(entry: TimeEntry): number {
  const start = new Date(entry.startTime).getTime();
  return Date.now() - start;
}

/**
 * Format duration in minutes to HH:MM string
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/**
 * Format elapsed time in milliseconds to HH:MM:SS string
 */
export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate total minutes for a list of entries
 */
export function calculateTotalMinutes(entries: TimeEntry[]): number {
  return entries.reduce((total, entry) => {
    // Only count complete and incomplete entries, not active
    if (entry.status !== 'active') {
      return total + calculateDuration(entry);
    }
    return total;
  }, 0);
}

/**
 * Get local date string (YYYY-MM-DD) from ISO timestamp
 */
export function getLocalDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-CA');
}

/**
 * Create DailyRecord from entries for a specific date
 */
export function createDailyRecord(date: string, entries: TimeEntry[]): DailyRecord {
  const dayEntries = entries.filter((entry) => getLocalDate(entry.startTime) === date);

  return {
    date,
    entries: dayEntries.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    ),
    totalMinutes: calculateTotalMinutes(dayEntries),
    hasIncomplete: dayEntries.some((e) => e.status === 'incomplete'),
    hasActive: dayEntries.some((e) => e.status === 'active')
  };
}

/**
 * Check if two time ranges overlap
 */
export function hasOverlap(
  start1: string,
  end1: string | null,
  start2: string,
  end2: string | null
): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = end1 ? new Date(end1).getTime() : Date.now();
  const s2 = new Date(start2).getTime();
  const e2 = end2 ? new Date(end2).getTime() : Date.now();

  return s1 < e2 && e1 > s2;
}

/**
 * Get all days in a month that have entries
 */
export function getDaysWithData(entries: TimeEntry[], year: number, month: number): Set<number> {
  const days = new Set<number>();

  entries.forEach(entry => {
    const date = new Date(entry.startTime);
    if (date.getFullYear() === year && date.getMonth() === month) {
      days.add(date.getDate());
    }
  });

  return days;
}

/**
 * Filter entries for a specific month
 */
export function getEntriesForMonth(entries: TimeEntry[], year: number, month: number): TimeEntry[] {
  return entries.filter(entry => {
    const date = new Date(entry.startTime);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}
