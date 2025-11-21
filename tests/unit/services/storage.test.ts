import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock localStorage
const mockLocalStorage: Record<string, string> = {};
vi.stubGlobal('localStorage', {
  getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
  setItem: vi.fn((key: string, value: string) => {
    mockLocalStorage[key] = value;
  }),
  removeItem: vi.fn((key: string) => {
    delete mockLocalStorage[key];
  }),
  clear: vi.fn(() => {
    Object.keys(mockLocalStorage).forEach((key) => delete mockLocalStorage[key]);
  })
});

// Mock chrome to be undefined so localStorage is used
vi.stubGlobal('chrome', undefined);

describe('storage service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(mockLocalStorage).forEach((key) => delete mockLocalStorage[key]);
  });

  describe('getEntriesByDate', () => {
    it('should return entries for a specific date', async () => {
      const { storageService } = await import('$lib/services/storage');

      // Setup: create entries for different dates
      const entry1 = await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T17:00:00.000Z',
        status: 'complete'
      });

      await storageService.createEntry({
        startTime: '2025-01-16T09:00:00.000Z',
        endTime: '2025-01-16T17:00:00.000Z',
        status: 'complete'
      });

      // Get entries for Jan 15
      const entries = await storageService.getEntriesByDate('2025-01-15');

      expect(entries.length).toBe(1);
      expect(entries[0].id).toBe(entry1.id);
    });

    it('should return empty array when no entries for date', async () => {
      const { storageService } = await import('$lib/services/storage');

      await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T17:00:00.000Z',
        status: 'complete'
      });

      const entries = await storageService.getEntriesByDate('2025-01-20');

      expect(entries).toEqual([]);
    });

    it('should sort entries by start time ascending', async () => {
      const { storageService } = await import('$lib/services/storage');

      // Create entries out of order
      await storageService.createEntry({
        startTime: '2025-01-15T14:00:00.000Z',
        endTime: '2025-01-15T17:00:00.000Z',
        status: 'complete'
      });

      await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T12:00:00.000Z',
        status: 'complete'
      });

      const entries = await storageService.getEntriesByDate('2025-01-15');

      expect(entries.length).toBe(2);
      expect(new Date(entries[0].startTime).getTime()).toBeLessThan(
        new Date(entries[1].startTime).getTime()
      );
    });

    it('should handle entries spanning midnight correctly', async () => {
      const { storageService } = await import('$lib/services/storage');

      // Entry that starts on Jan 15 but ends on Jan 16
      await storageService.createEntry({
        startTime: '2025-01-15T22:00:00.000Z',
        endTime: '2025-01-16T02:00:00.000Z',
        status: 'complete'
      });

      // Should appear on Jan 15 (based on start time)
      const jan15 = await storageService.getEntriesByDate('2025-01-15');
      const jan16 = await storageService.getEntriesByDate('2025-01-16');

      expect(jan15.length).toBe(1);
      expect(jan16.length).toBe(0);
    });
  });

  describe('overlap detection', () => {
    it('should throw OverlapError when entries overlap', async () => {
      const { storageService } = await import('$lib/services/storage');
      const { OverlapError } = await import('$lib/types');

      // Create first entry
      await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T12:00:00.000Z',
        status: 'complete'
      });

      // Try to create overlapping entry
      await expect(
        storageService.createEntry({
          startTime: '2025-01-15T11:00:00.000Z',
          endTime: '2025-01-15T14:00:00.000Z',
          status: 'complete'
        })
      ).rejects.toThrow(OverlapError);
    });

    it('should allow non-overlapping entries', async () => {
      const { storageService } = await import('$lib/services/storage');

      // Create first entry
      await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T12:00:00.000Z',
        status: 'complete'
      });

      // Should succeed for non-overlapping entry
      const entry2 = await storageService.createEntry({
        startTime: '2025-01-15T13:00:00.000Z',
        endTime: '2025-01-15T17:00:00.000Z',
        status: 'complete'
      });

      expect(entry2.id).toBeDefined();
    });

    it('should detect overlap when updating entry', async () => {
      const { storageService } = await import('$lib/services/storage');
      const { OverlapError } = await import('$lib/types');

      // Create two non-overlapping entries
      await storageService.createEntry({
        startTime: '2025-01-15T09:00:00.000Z',
        endTime: '2025-01-15T12:00:00.000Z',
        status: 'complete'
      });

      const entry2 = await storageService.createEntry({
        startTime: '2025-01-15T14:00:00.000Z',
        endTime: '2025-01-15T17:00:00.000Z',
        status: 'complete'
      });

      // Try to update entry2 to overlap with entry1
      await expect(
        storageService.updateEntry(entry2.id, {
          startTime: '2025-01-15T11:00:00.000Z'
        })
      ).rejects.toThrow(OverlapError);
    });
  });
});
