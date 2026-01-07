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

/**
 * Validate HH:MM time format
 * @param time - String to validate
 * @returns true if valid HH:MM format (00:00 - 23:59)
 */
export function isValidTimeFormat(time: string): boolean {
  if (typeof time !== 'string') return false;
  const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  return regex.test(time);
}

/**
 * Compare two time strings in HH:MM format
 * @param time1 - First time string
 * @param time2 - Second time string
 * @returns -1 if time1 < time2, 0 if equal, 1 if time1 > time2
 */
export function compareTime(time1: string, time2: string): -1 | 0 | 1 {
  const [h1, m1] = time1.split(':').map(Number);
  const [h2, m2] = time2.split(':').map(Number);
  const mins1 = h1 * 60 + m1;
  const mins2 = h2 * 60 + m2;

  if (mins1 < mins2) return -1;
  if (mins1 > mins2) return 1;
  return 0;
}

/**
 * Count workdays (Monday-Friday) in a month
 * @param year - Year (e.g., 2026)
 * @param month - Month 1-12
 * @returns Number of workdays
 */
export function getWorkdaysInMonth(year: number, month: number): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  let workdays = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = new Date(year, month - 1, day).getDay();
    // 0 = Sunday, 6 = Saturday
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workdays++;
    }
  }

  return workdays;
}

/**
 * Apply random offset to a time string
 * @param baseTime - Base time in HH:MM format
 * @param maxOffsetMinutes - Maximum offset in minutes
 * @param direction - 'before' subtracts, 'after' adds the offset
 * @returns Adjusted time in HH:MM format
 */
export function applyRandomOffset(
  baseTime: string,
  maxOffsetMinutes: number,
  direction: 'before' | 'after'
): string {
  const [hours, minutes] = baseTime.split(':').map(Number);
  const offset = Math.floor(Math.random() * (maxOffsetMinutes + 1));

  let totalMinutes = hours * 60 + minutes;

  if (direction === 'before') {
    totalMinutes -= offset;
  } else {
    totalMinutes += offset;
  }

  // Clamp to valid range (00:00 - 23:59)
  totalMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));

  const newHours = Math.floor(totalMinutes / 60);
  const newMins = totalMinutes % 60;

  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}
