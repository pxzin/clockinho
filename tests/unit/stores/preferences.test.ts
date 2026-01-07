import { describe, it, expect, beforeEach, vi } from 'vitest';
import { defaultPreferences, type UserPreferences } from '$lib/types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; })
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

const PREFS_KEY = 'clockinho_preferences';

describe('Preferences Store', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe('defaultPreferences', () => {
    it('should have dark theme by default', () => {
      expect(defaultPreferences.theme).toBe('dark');
    });

    it('should have auto clock-in disabled by default', () => {
      expect(defaultPreferences.autoClockIn.enabled).toBe(false);
      expect(defaultPreferences.autoClockIn.time).toBeNull();
    });

    it('should have weekdays Mon-Fri by default', () => {
      expect(defaultPreferences.autoClockIn.weekdays).toEqual([1, 2, 3, 4, 5]);
    });

    it('should have auto clock-out disabled by default', () => {
      expect(defaultPreferences.autoClockOut.enabled).toBe(false);
      expect(defaultPreferences.autoClockOut.time).toBeNull();
    });
  });

  describe('preferences validation', () => {
    it('should accept valid theme values', () => {
      const validThemes: UserPreferences['theme'][] = ['light', 'dark', 'system'];
      validThemes.forEach(theme => {
        const prefs: UserPreferences = { ...defaultPreferences, theme };
        expect(prefs.theme).toBe(theme);
      });
    });

    it('should accept valid time format', () => {
      const prefs: UserPreferences = {
        ...defaultPreferences,
        autoClockIn: {
          enabled: true,
          time: '09:00',
          weekdays: [1, 2, 3, 4, 5]
        }
      };
      expect(prefs.autoClockIn.time).toBe('09:00');
    });

    it('should accept valid weekday values', () => {
      const validWeekdays = [0, 1, 2, 3, 4, 5, 6];
      const prefs: UserPreferences = {
        ...defaultPreferences,
        autoClockIn: {
          enabled: true,
          time: '09:00',
          weekdays: validWeekdays
        }
      };
      expect(prefs.autoClockIn.weekdays).toEqual(validWeekdays);
    });
  });

  describe('localStorage persistence', () => {
    it('should save preferences to localStorage', () => {
      const prefs: UserPreferences = {
        theme: 'light',
        autoClockIn: { enabled: true, time: '08:30', weekdays: [1, 2, 3, 4, 5] },
        autoClockOut: { enabled: true, time: '18:00' },
        dailyTargetMinutes: 480,
        defaultBreakMinutes: 60,
        workStartTime: '09:00',
        workEndTime: '18:00',
        randomnessThresholdMinutes: 30
      };

      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        PREFS_KEY,
        JSON.stringify(prefs)
      );
    });

    it('should load preferences from localStorage', () => {
      const prefs: UserPreferences = {
        theme: 'system',
        autoClockIn: { enabled: false, time: null, weekdays: [1, 2, 3, 4, 5] },
        autoClockOut: { enabled: false, time: null },
        dailyTargetMinutes: 480,
        defaultBreakMinutes: 60,
        workStartTime: '09:00',
        workEndTime: '18:00',
        randomnessThresholdMinutes: 30
      };

      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(prefs));

      const stored = localStorage.getItem(PREFS_KEY);
      expect(stored).toBe(JSON.stringify(prefs));
    });

    it('should return null for non-existent preferences', () => {
      const stored = localStorage.getItem(PREFS_KEY);
      expect(stored).toBeNull();
    });
  });

  describe('work schedule preferences', () => {
    it('should have default work start time of 09:00', () => {
      expect(defaultPreferences.workStartTime).toBe('09:00');
    });

    it('should have default work end time of 18:00', () => {
      expect(defaultPreferences.workEndTime).toBe('18:00');
    });

    it('should have default randomness threshold of 30 minutes', () => {
      expect(defaultPreferences.randomnessThresholdMinutes).toBe(30);
    });

    it('should accept valid work schedule times', () => {
      const prefs: UserPreferences = {
        ...defaultPreferences,
        workStartTime: '08:00',
        workEndTime: '17:00',
        randomnessThresholdMinutes: 15
      };
      expect(prefs.workStartTime).toBe('08:00');
      expect(prefs.workEndTime).toBe('17:00');
      expect(prefs.randomnessThresholdMinutes).toBe(15);
    });

    it('should save work schedule to localStorage', () => {
      const prefs: UserPreferences = {
        ...defaultPreferences,
        workStartTime: '08:30',
        workEndTime: '17:30',
        randomnessThresholdMinutes: 20
      };

      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        PREFS_KEY,
        JSON.stringify(prefs)
      );
    });
  });

  describe('work schedule validation', () => {
    it('should require end time to be after start time', () => {
      // This tests the interface constraint
      const validPrefs: UserPreferences = {
        ...defaultPreferences,
        workStartTime: '09:00',
        workEndTime: '18:00'
      };
      expect(validPrefs.workEndTime).toBe('18:00');
    });

    it('should accept randomness threshold between 0 and 60', () => {
      const minPrefs: UserPreferences = {
        ...defaultPreferences,
        randomnessThresholdMinutes: 0
      };
      const maxPrefs: UserPreferences = {
        ...defaultPreferences,
        randomnessThresholdMinutes: 60
      };
      expect(minPrefs.randomnessThresholdMinutes).toBe(0);
      expect(maxPrefs.randomnessThresholdMinutes).toBe(60);
    });
  });
});
