import { describe, it, expect } from 'vitest';
import type { ExportData, TimeEntry } from '$lib/types';
import {
  validateBackfill,
  type BackfillConfig,
  type BackfillValidationResult
} from '$lib/services/backfill-harness';

// Helper to create a minimal valid config for March 2026
function makeConfig(overrides: Partial<BackfillConfig> = {}): BackfillConfig {
  return {
    year: 2026,
    month: 3,
    totalTargetMinutes: 22 * 480, // 22 workdays × 8h
    dailyTargetMinutes: 480,
    toleranceMinutes: 120,
    dailyToleranceMinutes: 30,
    excludedDates: [],
    overtimeDates: [],
    halfDayDates: [],
    timezoneOffsetHours: -3,
    minLunchMinutes: 45,
    maxLunchMinutes: 90,
    ...overrides
  };
}

// Helper to create a single complete entry
function makeEntry(
  id: string,
  startTime: string,
  endTime: string
): TimeEntry {
  return {
    id,
    startTime,
    endTime,
    status: 'complete',
    createdAt: startTime,
    updatedAt: endTime
  };
}

// Helper: generate a full day (AM + PM) for a given date (1-indexed day) in March 2026
// Times are in UTC; with offset -3, local 09:00 = UTC 12:00
function makeDayEntries(day: number, prefix: string = 'mar'): TimeEntry[] {
  const dd = String(day).padStart(2, '0');
  const base = `2026-03-${dd}`;
  // AM: 12:03 - 16:05 UTC (local 09:03 - 13:05, ~4h02m)
  // PM: 17:08 - 21:06 UTC (local 14:08 - 18:06, ~3h58m, lunch ~63min)
  // Total: ~8h00m
  return [
    makeEntry(`${prefix}-${dd}-am`, `${base}T12:03:00.000Z`, `${base}T16:05:00.000Z`),
    makeEntry(`${prefix}-${dd}-pm`, `${base}T17:08:00.000Z`, `${base}T21:06:00.000Z`)
  ];
}

// Generate entries for all workdays in March 2026
function makeValidMarchEntries(): TimeEntry[] {
  const entries: TimeEntry[] = [];
  // March 2026 workdays (Mon-Fri)
  const workdays = [
    2, 3, 4, 5, 6, 9, 10, 11, 12, 13,
    16, 17, 18, 19, 20, 23, 24, 25, 26, 27, 30, 31
  ];
  for (const day of workdays) {
    entries.push(...makeDayEntries(day));
  }
  return entries;
}

function makeValidExportData(entries?: TimeEntry[]): ExportData {
  return {
    version: 1,
    exportedAt: '2026-03-31T21:00:00.000Z',
    entries: entries || makeValidMarchEntries()
  };
}

function findCheck(result: BackfillValidationResult, id: string) {
  return result.checks.find((c) => c.id === id);
}

describe('backfill-harness', () => {
  describe('validateBackfill — valid data', () => {
    it('should pass all checks for valid March 2026 data', () => {
      const data = makeValidExportData();
      const config = makeConfig();
      const result = validateBackfill(data, config);

      expect(result.passed).toBe(true);
      expect(result.summary.failed).toBe(0);
      expect(result.summary.totalChecks).toBe(15);
      expect(result.summary.passed).toBe(15);
    });

    it('should pass when no overtime or half-day dates are configured', () => {
      const data = makeValidExportData();
      const config = makeConfig();
      const result = validateBackfill(data, config);

      expect(findCheck(result, 'overtime-days-exceeded')?.severity).toBe('pass');
      expect(findCheck(result, 'half-days-reduced')?.severity).toBe('pass');
    });
  });

  describe('check 1: schema-valid', () => {
    it('should fail when version is not 1', () => {
      const data = makeValidExportData();
      (data as { version: number }).version = 2;
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'schema-valid')?.severity).toBe('fail');
    });

    it('should fail when entries array is empty', () => {
      const data: ExportData = {
        version: 1,
        exportedAt: '2026-03-31T21:00:00.000Z',
        entries: []
      };
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'schema-valid')?.severity).toBe('fail');
    });

    it('should fail when exportedAt is empty', () => {
      const data = makeValidExportData();
      data.exportedAt = '';
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'schema-valid')?.severity).toBe('fail');
    });
  });

  describe('check 2: entries-complete', () => {
    it('should fail when an entry has status incomplete', () => {
      const entries = makeValidMarchEntries();
      entries[0].status = 'incomplete';
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'entries-complete')?.severity).toBe('fail');
    });

    it('should fail when an entry has null endTime', () => {
      const entries = makeValidMarchEntries();
      entries[0].endTime = null;
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'entries-complete')?.severity).toBe('fail');
    });
  });

  describe('check 3: time-ranges-valid', () => {
    it('should fail when startTime >= endTime', () => {
      const entries = makeValidMarchEntries();
      entries[0].endTime = entries[0].startTime; // equal
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'time-ranges-valid')?.severity).toBe('fail');
    });

    it('should fail when startTime > endTime', () => {
      const entries = makeValidMarchEntries();
      entries[0] = makeEntry('bad', '2026-03-02T16:00:00.000Z', '2026-03-02T12:00:00.000Z');
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'time-ranges-valid')?.severity).toBe('fail');
    });
  });

  describe('check 4: no-overlaps', () => {
    it('should fail when two entries overlap', () => {
      const entries = makeValidMarchEntries();
      // Make the PM entry start before the AM entry ends
      entries[1] = makeEntry('mar-02-pm', '2026-03-02T15:00:00.000Z', '2026-03-02T21:06:00.000Z');
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'no-overlaps')?.severity).toBe('fail');
    });
  });

  describe('check 5: no-weekend-entries', () => {
    it('should fail when an entry falls on a Saturday', () => {
      const entries = makeValidMarchEntries();
      // March 7, 2026 is a Saturday. Add an entry on it.
      entries.push(makeEntry('mar-07-am', '2026-03-07T12:03:00.000Z', '2026-03-07T16:05:00.000Z'));
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'no-weekend-entries')?.severity).toBe('fail');
    });

    it('should fail when an entry falls on a Sunday', () => {
      const entries = makeValidMarchEntries();
      // March 8, 2026 is a Sunday
      entries.push(makeEntry('mar-08-am', '2026-03-08T12:03:00.000Z', '2026-03-08T16:05:00.000Z'));
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'no-weekend-entries')?.severity).toBe('fail');
    });
  });

  describe('check 6: no-excluded-day-entries', () => {
    it('should fail when entries exist on excluded dates', () => {
      const data = makeValidExportData();
      const config = makeConfig({ excludedDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'no-excluded-day-entries')?.severity).toBe('fail');
    });

    it('should pass when excluded dates have no entries', () => {
      const data = makeValidExportData();
      // March 7 is Saturday — no entries generated
      const config = makeConfig({ excludedDates: ['2026-03-07'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'no-excluded-day-entries')?.severity).toBe('pass');
    });
  });

  describe('check 7: two-entries-per-day', () => {
    it('should fail when a normal day has only 1 entry', () => {
      const entries = makeValidMarchEntries();
      // Remove the PM entry for March 2
      const filtered = entries.filter((e) => e.id !== 'mar-02-pm');
      const data = makeValidExportData(filtered);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'two-entries-per-day')?.severity).toBe('fail');
    });

    it('should fail when a normal day has 3 entries', () => {
      const entries = makeValidMarchEntries();
      entries.push(makeEntry('mar-02-extra', '2026-03-02T22:00:00.000Z', '2026-03-02T23:00:00.000Z'));
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'two-entries-per-day')?.severity).toBe('fail');
    });
  });

  describe('check 8: one-entry-half-day', () => {
    it('should fail when a half-day has 2 entries', () => {
      const data = makeValidExportData();
      const config = makeConfig({ halfDayDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'one-entry-half-day')?.severity).toBe('fail');
    });

    it('should pass when half-day has exactly 1 entry', () => {
      const entries = makeValidMarchEntries();
      // Remove PM entry for March 2, mark as half-day
      const filtered = entries.filter((e) => e.id !== 'mar-02-pm');
      const data = makeValidExportData(filtered);
      const config = makeConfig({ halfDayDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'one-entry-half-day')?.severity).toBe('pass');
    });
  });

  describe('check 9: lunch-break-reasonable', () => {
    it('should fail when lunch break is too short', () => {
      const entries = makeValidMarchEntries();
      // Make PM start only 30 min after AM ends (too short)
      const idx = entries.findIndex((e) => e.id === 'mar-02-pm');
      entries[idx] = makeEntry('mar-02-pm', '2026-03-02T16:35:00.000Z', '2026-03-02T20:33:00.000Z');
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'lunch-break-reasonable')?.severity).toBe('fail');
    });

    it('should fail when lunch break is too long', () => {
      const entries = makeValidMarchEntries();
      // Make PM start 120 min after AM ends (too long)
      const idx = entries.findIndex((e) => e.id === 'mar-02-pm');
      entries[idx] = makeEntry('mar-02-pm', '2026-03-02T18:05:00.000Z', '2026-03-02T22:03:00.000Z');
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'lunch-break-reasonable')?.severity).toBe('fail');
    });
  });

  describe('check 10: daily-hours-in-range', () => {
    it('should fail when a normal day has too few hours', () => {
      const entries = makeValidMarchEntries();
      // Make March 2 AM very short: only 2h
      const amIdx = entries.findIndex((e) => e.id === 'mar-02-am');
      entries[amIdx] = makeEntry('mar-02-am', '2026-03-02T12:03:00.000Z', '2026-03-02T14:03:00.000Z');
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'daily-hours-in-range')?.severity).toBe('fail');
    });

    it('should not check overtime or half-day dates', () => {
      const entries = makeValidMarchEntries();
      // Make March 2 very short
      const amIdx = entries.findIndex((e) => e.id === 'mar-02-am');
      entries[amIdx] = makeEntry('mar-02-am', '2026-03-02T12:03:00.000Z', '2026-03-02T14:03:00.000Z');
      const data = makeValidExportData(entries);
      // Mark March 2 as overtime so it's skipped by this check
      const config = makeConfig({ overtimeDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'daily-hours-in-range')?.severity).toBe('pass');
    });
  });

  describe('check 11: overtime-days-exceeded', () => {
    it('should fail when overtime day does not exceed daily target', () => {
      const data = makeValidExportData();
      // March 2 has ~8h which equals target, not exceeds
      const config = makeConfig({ overtimeDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'overtime-days-exceeded')?.severity).toBe('fail');
    });

    it('should pass when overtime day exceeds daily target', () => {
      const entries = makeValidMarchEntries();
      // Make March 2 PM much longer
      const pmIdx = entries.findIndex((e) => e.id === 'mar-02-pm');
      entries[pmIdx] = makeEntry('mar-02-pm', '2026-03-02T17:08:00.000Z', '2026-03-02T23:30:00.000Z');
      const data = makeValidExportData(entries);
      const config = makeConfig({
        overtimeDates: ['2026-03-02'],
        toleranceMinutes: 500 // Increase total tolerance to account for extra hours
      });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'overtime-days-exceeded')?.severity).toBe('pass');
    });
  });

  describe('check 12: half-days-reduced', () => {
    it('should fail when half-day has too many hours', () => {
      const entries = makeValidMarchEntries();
      // Remove PM but keep AM (~4h, which matches half of 8h)
      const filtered = entries.filter((e) => e.id !== 'mar-02-pm');
      // But replace AM with something too long
      const amIdx = filtered.findIndex((e) => e.id === 'mar-02-am');
      filtered[amIdx] = makeEntry('mar-02-am', '2026-03-02T12:03:00.000Z', '2026-03-02T19:03:00.000Z'); // 7h
      const data = makeValidExportData(filtered);
      const config = makeConfig({ halfDayDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'half-days-reduced')?.severity).toBe('fail');
    });

    it('should pass when half-day is approximately half the target', () => {
      const entries = makeValidMarchEntries();
      const filtered = entries.filter((e) => e.id !== 'mar-02-pm');
      const data = makeValidExportData(filtered);
      const config = makeConfig({ halfDayDates: ['2026-03-02'] });
      const result = validateBackfill(data, config);
      // AM is ~4h02m, half target is 240m, tolerance is 30m → pass
      expect(findCheck(result, 'half-days-reduced')?.severity).toBe('pass');
    });
  });

  describe('check 13: total-hours-match', () => {
    it('should fail when total is too far from target', () => {
      // Use a very low target
      const data = makeValidExportData();
      const config = makeConfig({
        totalTargetMinutes: 100,
        toleranceMinutes: 10
      });
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'total-hours-match')?.severity).toBe('fail');
    });

    it('should pass when total is within tolerance', () => {
      const data = makeValidExportData();
      const config = makeConfig();
      const result = validateBackfill(data, config);
      expect(findCheck(result, 'total-hours-match')?.severity).toBe('pass');
    });
  });

  describe('check 14: ids-unique', () => {
    it('should fail when duplicate IDs exist', () => {
      const entries = makeValidMarchEntries();
      entries[0].id = entries[1].id; // duplicate
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'ids-unique')?.severity).toBe('fail');
    });
  });

  describe('check 15: month-boundary', () => {
    it('should fail when entries are outside the specified month', () => {
      const entries = makeValidMarchEntries();
      entries.push(makeEntry('apr-01-am', '2026-04-01T12:03:00.000Z', '2026-04-01T16:05:00.000Z'));
      const data = makeValidExportData(entries);
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'month-boundary')?.severity).toBe('fail');
    });

    it('should pass when all entries are in the specified month', () => {
      const data = makeValidExportData();
      const result = validateBackfill(data, makeConfig());
      expect(findCheck(result, 'month-boundary')?.severity).toBe('pass');
    });
  });

  describe('edge cases', () => {
    it('should handle February with 28 days', () => {
      // Feb 2026 workdays: 2,3,4,5,6, 9,10,11,12,13, 16,17,18,19,20, 23,24,25,26,27
      const workdays = [2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27];
      const entries: TimeEntry[] = [];
      for (const day of workdays) {
        const dd = String(day).padStart(2, '0');
        const base = `2026-02-${dd}`;
        entries.push(
          makeEntry(`feb-${dd}-am`, `${base}T12:03:00.000Z`, `${base}T16:05:00.000Z`),
          makeEntry(`feb-${dd}-pm`, `${base}T17:08:00.000Z`, `${base}T21:06:00.000Z`)
        );
      }
      const data: ExportData = {
        version: 1,
        exportedAt: '2026-02-28T21:00:00.000Z',
        entries
      };
      const config = makeConfig({
        month: 2,
        totalTargetMinutes: 20 * 480
      });
      const result = validateBackfill(data, config);
      expect(result.passed).toBe(true);
    });

    it('should handle a month where all workdays are holidays', () => {
      // All workdays excluded — no entries expected
      const workdays = [2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27, 30, 31];
      const excludedDates = workdays.map((d) => `2026-03-${String(d).padStart(2, '0')}`);
      const data: ExportData = {
        version: 1,
        exportedAt: '2026-03-31T21:00:00.000Z',
        entries: [
          // Need at least 1 entry for schema-valid — but this conflicts with "all excluded"
          // This is a genuine edge case: if ALL days are excluded, no entries should exist
          // but schema-valid requires non-empty entries. This is a valid conflict.
        ]
      };
      const config = makeConfig({
        excludedDates,
        totalTargetMinutes: 0,
        toleranceMinutes: 0
      });
      const result = validateBackfill(data, config);
      // schema-valid will fail because entries is empty, which is correct
      expect(findCheck(result, 'schema-valid')?.severity).toBe('fail');
      // But other checks should pass with empty entries
      expect(findCheck(result, 'no-overlaps')?.severity).toBe('pass');
      expect(findCheck(result, 'no-weekend-entries')?.severity).toBe('pass');
    });

    it('should correctly apply timezone offset for boundary dates', () => {
      // Entry at UTC 2026-04-01T02:00:00 with offset -3 → local 2026-03-31T23:00
      // This should count as March
      const entries = makeValidMarchEntries();
      // Replace the last PM entry with one that crosses midnight in UTC
      const pmIdx = entries.findIndex((e) => e.id === 'mar-31-pm');
      entries[pmIdx] = makeEntry('mar-31-pm', '2026-04-01T00:08:00.000Z', '2026-04-01T00:30:00.000Z');
      const data = makeValidExportData(entries);
      const config = makeConfig();
      const result = validateBackfill(data, config);
      // With offset -3, 2026-04-01T00:08 UTC → 2026-03-31T21:08 local → still March
      expect(findCheck(result, 'month-boundary')?.severity).toBe('pass');
    });
  });

  describe('summary', () => {
    it('should correctly count passed, failed, and warnings', () => {
      const data = makeValidExportData();
      const config = makeConfig();
      const result = validateBackfill(data, config);
      expect(result.summary.totalChecks).toBe(15);
      expect(result.summary.passed + result.summary.failed + result.summary.warnings).toBe(15);
    });

    it('should set passed=false when any check fails', () => {
      const data = makeValidExportData();
      (data as { version: number }).version = 2; // Force schema-valid failure
      const result = validateBackfill(data, makeConfig());
      expect(result.passed).toBe(false);
      expect(result.summary.failed).toBeGreaterThan(0);
    });
  });
});
