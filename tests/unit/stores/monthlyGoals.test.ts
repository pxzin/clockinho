import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { MonthlyGoal } from '$lib/types';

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

describe('Monthly Goals Store', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
    vi.resetModules();
  });

  describe('load()', () => {
    it('should load empty array when no data exists', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.goals).toEqual([]);
      expect(monthlyGoalsStore.loading).toBe(false);
    });

    it('should load existing goals from localStorage', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.goals).toEqual(existingGoals);
    });

    it('should handle corrupted localStorage data', async () => {
      localStorageMock.getItem.mockReturnValueOnce('invalid json');

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.goals).toEqual([]);
    });
  });

  describe('setGoal()', () => {
    it('should create a new goal', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();
      await monthlyGoalsStore.setGoal('2026-01', 160);

      expect(monthlyGoalsStore.goals).toHaveLength(1);
      expect(monthlyGoalsStore.goals[0].monthKey).toBe('2026-01');
      expect(monthlyGoalsStore.goals[0].targetHours).toBe(160);
      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('should update an existing goal', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();
      await monthlyGoalsStore.setGoal('2026-01', 180);

      expect(monthlyGoalsStore.goals).toHaveLength(1);
      expect(monthlyGoalsStore.goals[0].targetHours).toBe(180);
    });

    it('should throw error for invalid month key', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      await expect(monthlyGoalsStore.setGoal('invalid', 160)).rejects.toThrow('Invalid month key format');
      await expect(monthlyGoalsStore.setGoal('2026-13', 160)).rejects.toThrow('Invalid month key format');
      await expect(monthlyGoalsStore.setGoal('2026-1', 160)).rejects.toThrow('Invalid month key format');
    });

    it('should throw error for negative target hours', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      await expect(monthlyGoalsStore.setGoal('2026-01', -1)).rejects.toThrow('Target hours must be >= 0');
    });

    it('should accept zero target hours', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();
      await monthlyGoalsStore.setGoal('2026-01', 0);

      expect(monthlyGoalsStore.goals[0].targetHours).toBe(0);
    });
  });

  describe('hasGoal()', () => {
    it('should return true when goal exists', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.hasGoal('2026-01')).toBe(true);
    });

    it('should return false when goal does not exist', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.hasGoal('2026-01')).toBe(false);
    });
  });

  describe('getGoal()', () => {
    it('should return goal when it exists', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const goal = monthlyGoalsStore.getGoal('2026-01');
      expect(goal).not.toBeNull();
      expect(goal?.targetHours).toBe(160);
    });

    it('should return null when goal does not exist', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      expect(monthlyGoalsStore.getGoal('2026-01')).toBeNull();
    });
  });

  describe('calculateSuggestedGoal()', () => {
    it('should calculate based on workdays and daily hours', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');

      // January 2026 has 22 workdays
      const suggested = monthlyGoalsStore.calculateSuggestedGoal('2026-01', 8);
      expect(suggested).toBe(176); // 22 * 8

      // February 2026 has 20 workdays
      const suggestedFeb = monthlyGoalsStore.calculateSuggestedGoal('2026-02', 8);
      expect(suggestedFeb).toBe(160); // 20 * 8
    });

    it('should work with fractional daily hours', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');

      // January 2026 has 22 workdays
      const suggested = monthlyGoalsStore.calculateSuggestedGoal('2026-01', 7.5);
      expect(suggested).toBe(165); // 22 * 7.5
    });

    it('should throw error for invalid month key', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');

      expect(() => monthlyGoalsStore.calculateSuggestedGoal('invalid', 8)).toThrow('Invalid month key format');
    });
  });

  describe('removeGoal()', () => {
    it('should remove an existing goal', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();
      await monthlyGoalsStore.removeGoal('2026-01');

      expect(monthlyGoalsStore.goals).toHaveLength(0);
      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('should do nothing when goal does not exist', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();
      await monthlyGoalsStore.removeGoal('2026-01');

      expect(monthlyGoalsStore.goals).toHaveLength(0);
    });
  });

  describe('calculateProgress()', () => {
    it('should return no_goal status when no goal exists', async () => {
      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const progress = monthlyGoalsStore.calculateProgress('2026-01', 7200); // 120 hours in minutes

      expect(progress.status).toBe('no_goal');
      expect(progress.goal).toBeNull();
      expect(progress.workedHours).toBe(120);
      expect(progress.differenceHours).toBe(0);
      expect(progress.percentComplete).toBe(0);
    });

    it('should return pending status when under goal', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const progress = monthlyGoalsStore.calculateProgress('2026-01', 7200); // 120 hours

      expect(progress.status).toBe('pending');
      expect(progress.workedHours).toBe(120);
      expect(progress.differenceHours).toBe(-40);
      expect(progress.percentComplete).toBe(75);
    });

    it('should return achieved status when exactly at goal', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const progress = monthlyGoalsStore.calculateProgress('2026-01', 9600); // 160 hours

      expect(progress.status).toBe('achieved');
      expect(progress.differenceHours).toBe(0);
      expect(progress.percentComplete).toBe(100);
    });

    it('should return exceeded status when over goal', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 160,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const progress = monthlyGoalsStore.calculateProgress('2026-01', 10200); // 170 hours

      expect(progress.status).toBe('exceeded');
      expect(progress.workedHours).toBe(170);
      expect(progress.differenceHours).toBe(10);
      expect(progress.percentComplete).toBe(106);
    });

    it('should handle zero target hours', async () => {
      const existingGoals: MonthlyGoal[] = [{
        monthKey: '2026-01',
        targetHours: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }];
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existingGoals));

      const { monthlyGoalsStore } = await import('$lib/stores/monthlyGoals.svelte');
      await monthlyGoalsStore.load();

      const progress = monthlyGoalsStore.calculateProgress('2026-01', 60); // 1 hour

      expect(progress.status).toBe('exceeded');
      expect(progress.percentComplete).toBe(100);
    });
  });
});
