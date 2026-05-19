import type { TimeEntry, ExportData } from '$lib/types';
import { hasOverlap } from '$lib/services/timeCalculations';

export interface BackfillConfig {
  year: number;
  /** 1-indexed month */
  month: number;
  totalTargetMinutes: number;
  dailyTargetMinutes: number;
  /** Tolerance for total hours match (default: 120 = 2h) */
  toleranceMinutes: number;
  /** Tolerance for daily hours (default: 30) */
  dailyToleranceMinutes: number;
  /** YYYY-MM-DD dates to exclude (holidays, absences, vacation) */
  excludedDates: string[];
  /** YYYY-MM-DD dates with overtime */
  overtimeDates: string[];
  /** YYYY-MM-DD dates with half-day */
  halfDayDates: string[];
  /** UTC offset in hours (e.g., -3 for BRT) */
  timezoneOffsetHours: number;
  /** Minimum lunch break in minutes (default: 45) */
  minLunchMinutes: number;
  /** Maximum lunch break in minutes (default: 90) */
  maxLunchMinutes: number;
}

export type CheckSeverity = 'pass' | 'fail' | 'warning';

export interface BackfillCheck {
  id: string;
  label: string;
  severity: CheckSeverity;
  message: string;
}

export interface BackfillValidationResult {
  passed: boolean;
  checks: BackfillCheck[];
  summary: {
    totalChecks: number;
    passed: number;
    failed: number;
    warnings: number;
  };
}

function getLocalDateWithOffset(isoString: string, offsetHours: number): string {
  const date = new Date(isoString);
  const utcMs = date.getTime();
  const localMs = utcMs + offsetHours * 60 * 60 * 1000;
  const localDate = new Date(localMs);
  const y = localDate.getUTCFullYear();
  const m = String(localDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(localDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

function entryDurationMinutes(entry: TimeEntry): number {
  const start = new Date(entry.startTime).getTime();
  const end = new Date(entry.endTime!).getTime();
  return (end - start) / 60000;
}

function groupEntriesByDate(
  entries: TimeEntry[],
  offsetHours: number
): Map<string, TimeEntry[]> {
  const map = new Map<string, TimeEntry[]>();
  for (const entry of entries) {
    const date = getLocalDateWithOffset(entry.startTime, offsetHours);
    const list = map.get(date) || [];
    list.push(entry);
    map.set(date, list);
  }
  // Sort entries within each day
  for (const [, list] of map) {
    list.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }
  return map;
}

function getAllWorkdaysInMonth(year: number, month: number): string[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const workdays: string[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dow = new Date(year, month - 1, day).getDay();
    if (dow !== 0 && dow !== 6) {
      const m = String(month).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      workdays.push(`${year}-${m}-${d}`);
    }
  }
  return workdays;
}

function check(
  id: string,
  label: string,
  passed: boolean,
  message: string
): BackfillCheck {
  return { id, label, severity: passed ? 'pass' : 'fail', message };
}

export function validateBackfill(
  data: ExportData,
  config: BackfillConfig
): BackfillValidationResult {
  const checks: BackfillCheck[] = [];
  const offset = config.timezoneOffsetHours;

  // 1. schema-valid
  const schemaValid =
    data.version === 1 &&
    typeof data.exportedAt === 'string' &&
    data.exportedAt.length > 0 &&
    Array.isArray(data.entries) &&
    data.entries.length > 0;
  checks.push(
    check(
      'schema-valid',
      'Schema valid',
      schemaValid,
      schemaValid
        ? 'ExportData has version:1, valid exportedAt, and non-empty entries'
        : 'ExportData schema validation failed'
    )
  );

  // 2. entries-complete
  const allComplete = data.entries.every(
    (e) => e.status === 'complete' && e.endTime !== null
  );
  checks.push(
    check(
      'entries-complete',
      'All entries complete',
      allComplete,
      allComplete
        ? 'All entries have status:complete and non-null endTime'
        : `${data.entries.filter((e) => e.status !== 'complete' || e.endTime === null).length} entries are not complete`
    )
  );

  // 3. time-ranges-valid
  const allRangesValid = data.entries.every((e) => {
    if (!e.endTime) return false;
    return new Date(e.startTime).getTime() < new Date(e.endTime).getTime();
  });
  checks.push(
    check(
      'time-ranges-valid',
      'Time ranges valid',
      allRangesValid,
      allRangesValid
        ? 'All entries have startTime < endTime'
        : 'Some entries have invalid time ranges'
    )
  );

  // 4. no-overlaps
  let hasOverlaps = false;
  for (let i = 0; i < data.entries.length; i++) {
    for (let j = i + 1; j < data.entries.length; j++) {
      const a = data.entries[i];
      const b = data.entries[j];
      if (hasOverlap(a.startTime, a.endTime, b.startTime, b.endTime)) {
        hasOverlaps = true;
        break;
      }
    }
    if (hasOverlaps) break;
  }
  checks.push(
    check(
      'no-overlaps',
      'No overlaps',
      !hasOverlaps,
      hasOverlaps ? 'Found overlapping entries' : 'No overlapping entries found'
    )
  );

  // 5. no-weekend-entries
  const weekendEntries = data.entries.filter((e) => {
    const date = getLocalDateWithOffset(e.startTime, offset);
    const dow = getDayOfWeek(date);
    return dow === 0 || dow === 6;
  });
  checks.push(
    check(
      'no-weekend-entries',
      'No weekend entries',
      weekendEntries.length === 0,
      weekendEntries.length === 0
        ? 'No entries on weekends'
        : `${weekendEntries.length} entries found on weekends`
    )
  );

  // 6. no-excluded-day-entries
  const excludedSet = new Set(config.excludedDates);
  const excludedDayEntries = data.entries.filter((e) =>
    excludedSet.has(getLocalDateWithOffset(e.startTime, offset))
  );
  checks.push(
    check(
      'no-excluded-day-entries',
      'No excluded day entries',
      excludedDayEntries.length === 0,
      excludedDayEntries.length === 0
        ? 'No entries on excluded dates'
        : `${excludedDayEntries.length} entries found on excluded dates`
    )
  );

  // Group entries by date for per-day checks
  const byDate = groupEntriesByDate(data.entries, offset);
  const overtimeSet = new Set(config.overtimeDates);
  const halfDaySet = new Set(config.halfDayDates);

  // 7. two-entries-per-day (normal + overtime days)
  const normalOrOvertimeDays = [...byDate.entries()].filter(
    ([date]) => !halfDaySet.has(date) && !excludedSet.has(date)
  );
  const wrongCountDays = normalOrOvertimeDays.filter(
    ([, entries]) => entries.length !== 2
  );
  checks.push(
    check(
      'two-entries-per-day',
      'Two entries per day',
      wrongCountDays.length === 0,
      wrongCountDays.length === 0
        ? 'All normal/overtime days have exactly 2 entries'
        : `${wrongCountDays.length} days don't have exactly 2 entries: ${wrongCountDays.map(([d, e]) => `${d}(${e.length})`).join(', ')}`
    )
  );

  // 8. one-entry-half-day
  const halfDayWrong = [...byDate.entries()].filter(
    ([date, entries]) => halfDaySet.has(date) && entries.length !== 1
  );
  checks.push(
    check(
      'one-entry-half-day',
      'One entry per half-day',
      halfDayWrong.length === 0,
      halfDayWrong.length === 0
        ? 'All half-days have exactly 1 entry'
        : `${halfDayWrong.length} half-days don't have exactly 1 entry`
    )
  );

  // 9. lunch-break-reasonable
  let lunchIssues = 0;
  for (const [date, entries] of byDate) {
    if (halfDaySet.has(date) || excludedSet.has(date)) continue;
    if (entries.length !== 2) continue;
    const amEnd = new Date(entries[0].endTime!).getTime();
    const pmStart = new Date(entries[1].startTime).getTime();
    const gapMinutes = (pmStart - amEnd) / 60000;
    if (gapMinutes < config.minLunchMinutes || gapMinutes > config.maxLunchMinutes) {
      lunchIssues++;
    }
  }
  checks.push(
    check(
      'lunch-break-reasonable',
      'Lunch break reasonable',
      lunchIssues === 0,
      lunchIssues === 0
        ? `All lunch breaks between ${config.minLunchMinutes}-${config.maxLunchMinutes} min`
        : `${lunchIssues} days have lunch breaks outside ${config.minLunchMinutes}-${config.maxLunchMinutes} min range`
    )
  );

  // 10. daily-hours-in-range (normal days only)
  let dailyRangeIssues = 0;
  for (const [date, entries] of byDate) {
    if (overtimeSet.has(date) || halfDaySet.has(date) || excludedSet.has(date)) continue;
    const totalMin = entries.reduce((sum, e) => sum + entryDurationMinutes(e), 0);
    if (
      totalMin < config.dailyTargetMinutes - config.dailyToleranceMinutes ||
      totalMin > config.dailyTargetMinutes + config.dailyToleranceMinutes
    ) {
      dailyRangeIssues++;
    }
  }
  checks.push(
    check(
      'daily-hours-in-range',
      'Daily hours in range',
      dailyRangeIssues === 0,
      dailyRangeIssues === 0
        ? `All normal days within ${config.dailyTargetMinutes}±${config.dailyToleranceMinutes} min`
        : `${dailyRangeIssues} normal days outside daily target range`
    )
  );

  // 11. overtime-days-exceeded
  let overtimeIssues = 0;
  for (const date of config.overtimeDates) {
    const entries = byDate.get(date);
    if (!entries) continue;
    const totalMin = entries.reduce((sum, e) => sum + entryDurationMinutes(e), 0);
    if (totalMin <= config.dailyTargetMinutes) {
      overtimeIssues++;
    }
  }
  if (config.overtimeDates.length === 0) {
    checks.push(
      check('overtime-days-exceeded', 'Overtime days exceeded target', true, 'No overtime days configured')
    );
  } else {
    checks.push(
      check(
        'overtime-days-exceeded',
        'Overtime days exceeded target',
        overtimeIssues === 0,
        overtimeIssues === 0
          ? 'All overtime days exceed daily target'
          : `${overtimeIssues} overtime days did not exceed daily target`
      )
    );
  }

  // 12. half-days-reduced
  let halfDayIssues = 0;
  const halfTarget = config.dailyTargetMinutes / 2;
  const halfTolerance = config.dailyToleranceMinutes;
  for (const date of config.halfDayDates) {
    const entries = byDate.get(date);
    if (!entries) continue;
    const totalMin = entries.reduce((sum, e) => sum + entryDurationMinutes(e), 0);
    if (
      totalMin < halfTarget - halfTolerance ||
      totalMin > halfTarget + halfTolerance
    ) {
      halfDayIssues++;
    }
  }
  if (config.halfDayDates.length === 0) {
    checks.push(
      check('half-days-reduced', 'Half-days reduced', true, 'No half-days configured')
    );
  } else {
    checks.push(
      check(
        'half-days-reduced',
        'Half-days reduced',
        halfDayIssues === 0,
        halfDayIssues === 0
          ? 'All half-days have approximately half the daily target'
          : `${halfDayIssues} half-days outside expected range`
      )
    );
  }

  // 13. total-hours-match
  const totalMinutes = data.entries.reduce(
    (sum, e) => sum + entryDurationMinutes(e),
    0
  );
  const totalInRange =
    totalMinutes >= config.totalTargetMinutes - config.toleranceMinutes &&
    totalMinutes <= config.totalTargetMinutes + config.toleranceMinutes;
  checks.push(
    check(
      'total-hours-match',
      'Total hours match',
      totalInRange,
      totalInRange
        ? `Total ${Math.round(totalMinutes)} min within ${config.totalTargetMinutes}±${config.toleranceMinutes} min`
        : `Total ${Math.round(totalMinutes)} min outside range ${config.totalTargetMinutes}±${config.toleranceMinutes} min`
    )
  );

  // 14. ids-unique
  const ids = data.entries.map((e) => e.id);
  const uniqueIds = new Set(ids);
  checks.push(
    check(
      'ids-unique',
      'IDs unique',
      uniqueIds.size === ids.length,
      uniqueIds.size === ids.length
        ? 'All entry IDs are unique'
        : `${ids.length - uniqueIds.size} duplicate IDs found`
    )
  );

  // 15. month-boundary
  const monthStr = `${config.year}-${String(config.month).padStart(2, '0')}`;
  const outOfMonth = data.entries.filter((e) => {
    const date = getLocalDateWithOffset(e.startTime, offset);
    return !date.startsWith(monthStr);
  });
  checks.push(
    check(
      'month-boundary',
      'Month boundary',
      outOfMonth.length === 0,
      outOfMonth.length === 0
        ? `All entries belong to ${monthStr}`
        : `${outOfMonth.length} entries outside ${monthStr}`
    )
  );

  const passed = checks.filter((c) => c.severity === 'pass').length;
  const failed = checks.filter((c) => c.severity === 'fail').length;
  const warnings = checks.filter((c) => c.severity === 'warning').length;

  return {
    passed: failed === 0,
    checks,
    summary: {
      totalChecks: checks.length,
      passed,
      failed,
      warnings
    }
  };
}

export { getAllWorkdaysInMonth, getLocalDateWithOffset };
