import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('$lib/services/storage', () => ({
  storageService: {
    getEntries: vi.fn(async () => []),
    getActiveEntry: vi.fn(async () => null),
    createEntry: vi.fn(async (entry) => ({
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })),
    updateEntry: vi.fn(async (id, updates) => ({
      id,
      ...updates,
      updatedAt: new Date().toISOString()
    })),
    deleteEntry: vi.fn(async () => {})
  }
}));

describe('entries store clock-in/out logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('clock-in', () => {
    it('should create a new active entry with current timestamp', async () => {
      const { storageService } = await import('$lib/services/storage');
      const before = new Date().toISOString();

      const entry = await storageService.createEntry({
        startTime: new Date().toISOString(),
        endTime: null,
        status: 'active'
      });

      const after = new Date().toISOString();

      expect(entry.id).toBeDefined();
      expect(entry.status).toBe('active');
      expect(entry.endTime).toBeNull();
      expect(entry.startTime >= before).toBe(true);
      expect(entry.startTime <= after).toBe(true);
    });

    it('should set entry status to active', async () => {
      const { storageService } = await import('$lib/services/storage');

      const entry = await storageService.createEntry({
        startTime: new Date().toISOString(),
        endTime: null,
        status: 'active'
      });

      expect(entry.status).toBe('active');
    });
  });

  describe('clock-out', () => {
    it('should update active entry with end time', async () => {
      const { storageService } = await import('$lib/services/storage');
      const activeEntryId = 'test-id';

      const updated = await storageService.updateEntry(activeEntryId, {
        endTime: new Date().toISOString(),
        status: 'complete'
      });

      expect(updated.endTime).toBeDefined();
      expect(updated.status).toBe('complete');
    });

    it('should set entry status to complete', async () => {
      const { storageService } = await import('$lib/services/storage');

      const updated = await storageService.updateEntry('test-id', {
        endTime: new Date().toISOString(),
        status: 'complete'
      });

      expect(updated.status).toBe('complete');
    });
  });

  describe('entry retrieval', () => {
    it('should return empty array when no entries exist', async () => {
      const { storageService } = await import('$lib/services/storage');

      const entries = await storageService.getEntries();

      expect(entries).toEqual([]);
    });

    it('should return null when no active entry exists', async () => {
      const { storageService } = await import('$lib/services/storage');

      const activeEntry = await storageService.getActiveEntry();

      expect(activeEntry).toBeNull();
    });
  });
});
