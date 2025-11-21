/**
 * Format a date as YYYY-MM-DD
 */
export function formatDateISO(date: Date): string {
  return date.toLocaleDateString('en-CA');
}

/**
 * Format a date for display (e.g., "Nov 21, 2025")
 */
export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Format time for display (e.g., "09:30 AM")
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format time for 24h display (e.g., "09:30")
 */
export function formatTime24h(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function getTodayISO(): string {
  return formatDateISO(new Date());
}

/**
 * Check if a date string is today
 */
export function isToday(dateStr: string): boolean {
  return dateStr === getTodayISO();
}

/**
 * Get previous day's date as YYYY-MM-DD
 */
export function getPreviousDay(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00'); // Use noon to avoid timezone issues
  date.setDate(date.getDate() - 1);
  return formatDateISO(date);
}

/**
 * Get next day's date as YYYY-MM-DD
 */
export function getNextDay(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  date.setDate(date.getDate() + 1);
  return formatDateISO(date);
}

/**
 * Format a date as day of week (e.g., "Monday")
 */
export function formatDayOfWeek(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date + 'T12:00:00') : date;
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Get relative day label (Today, Yesterday, or date)
 */
export function getRelativeDayLabel(dateStr: string): string {
  const today = getTodayISO();
  const yesterday = getPreviousDay(today);

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  return formatDateDisplay(new Date(dateStr + 'T12:00:00'));
}
