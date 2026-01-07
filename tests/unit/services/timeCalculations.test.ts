import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isValidTimeFormat,
  compareTime,
  getWorkdaysInMonth,
  applyRandomOffset
} from '$lib/services/timeCalculations';

describe('isValidTimeFormat', () => {
  it('should return true for valid HH:MM format', () => {
    expect(isValidTimeFormat('00:00')).toBe(true);
    expect(isValidTimeFormat('09:00')).toBe(true);
    expect(isValidTimeFormat('12:30')).toBe(true);
    expect(isValidTimeFormat('18:45')).toBe(true);
    expect(isValidTimeFormat('23:59')).toBe(true);
  });

  it('should return false for invalid format', () => {
    expect(isValidTimeFormat('9:00')).toBe(false); // Missing leading zero
    expect(isValidTimeFormat('24:00')).toBe(false); // Hour out of range
    expect(isValidTimeFormat('12:60')).toBe(false); // Minutes out of range
    expect(isValidTimeFormat('12-30')).toBe(false); // Wrong separator
    expect(isValidTimeFormat('12:3')).toBe(false); // Missing leading zero for minutes
    expect(isValidTimeFormat('abc')).toBe(false);
    expect(isValidTimeFormat('')).toBe(false);
  });

  it('should return false for non-string input', () => {
    expect(isValidTimeFormat(null as unknown as string)).toBe(false);
    expect(isValidTimeFormat(undefined as unknown as string)).toBe(false);
    expect(isValidTimeFormat(123 as unknown as string)).toBe(false);
  });
});

describe('compareTime', () => {
  it('should return -1 when first time is earlier', () => {
    expect(compareTime('08:00', '09:00')).toBe(-1);
    expect(compareTime('09:00', '09:30')).toBe(-1);
    expect(compareTime('00:00', '23:59')).toBe(-1);
  });

  it('should return 1 when first time is later', () => {
    expect(compareTime('10:00', '09:00')).toBe(1);
    expect(compareTime('09:30', '09:00')).toBe(1);
    expect(compareTime('23:59', '00:00')).toBe(1);
  });

  it('should return 0 when times are equal', () => {
    expect(compareTime('09:00', '09:00')).toBe(0);
    expect(compareTime('12:30', '12:30')).toBe(0);
    expect(compareTime('00:00', '00:00')).toBe(0);
  });
});

describe('getWorkdaysInMonth', () => {
  it('should count workdays correctly for January 2026', () => {
    // January 2026 has 31 days
    // Jan 1 is Thursday, Jan 31 is Saturday
    // Workdays: 22 (excluding 4 Saturdays and 5 Sundays)
    expect(getWorkdaysInMonth(2026, 1)).toBe(22);
  });

  it('should count workdays correctly for February 2026', () => {
    // February 2026 has 28 days (not a leap year)
    // Feb 1 is Sunday, Feb 28 is Saturday
    // Workdays: 20
    expect(getWorkdaysInMonth(2026, 2)).toBe(20);
  });

  it('should count workdays correctly for February 2024 (leap year)', () => {
    // February 2024 has 29 days (leap year)
    // Feb 1 is Thursday, Feb 29 is Thursday
    // Workdays: 21
    expect(getWorkdaysInMonth(2024, 2)).toBe(21);
  });

  it('should handle months with different starting days', () => {
    // April 2026 starts on Wednesday, has 30 days
    // Workdays: 22
    expect(getWorkdaysInMonth(2026, 4)).toBe(22);
  });
});

describe('applyRandomOffset', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return same time when offset is 0', () => {
    vi.mocked(Math.random).mockReturnValue(0);
    expect(applyRandomOffset('09:00', 0, 'before')).toBe('09:00');
    expect(applyRandomOffset('09:00', 0, 'after')).toBe('09:00');
  });

  it('should subtract offset when direction is before', () => {
    // Mock random to return 0.5, which gives offset of 15 for maxOffset 30
    vi.mocked(Math.random).mockReturnValue(0.5);
    const result = applyRandomOffset('09:00', 30, 'before');
    expect(result).toBe('08:45');
  });

  it('should add offset when direction is after', () => {
    vi.mocked(Math.random).mockReturnValue(0.5);
    const result = applyRandomOffset('17:00', 30, 'after');
    expect(result).toBe('17:15');
  });

  it('should not go below 00:00', () => {
    vi.mocked(Math.random).mockReturnValue(0.999);
    const result = applyRandomOffset('00:15', 60, 'before');
    expect(result).toBe('00:00');
  });

  it('should not go above 23:59', () => {
    vi.mocked(Math.random).mockReturnValue(0.999);
    const result = applyRandomOffset('23:45', 60, 'after');
    expect(result).toBe('23:59');
  });

  it('should produce different results with different random values', () => {
    vi.mocked(Math.random).mockReturnValue(0);
    const result1 = applyRandomOffset('09:00', 30, 'before');

    vi.mocked(Math.random).mockReturnValue(0.999);
    const result2 = applyRandomOffset('09:00', 30, 'before');

    expect(result1).not.toBe(result2);
  });
});
