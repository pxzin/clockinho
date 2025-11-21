# Storage API Contract

**Date**: 2025-11-21
**Feature**: 001-clock-in-tracker

This document defines the internal API contract for the storage service layer.

## Storage Service Interface

```typescript
interface StorageService {
  // Read operations
  getEntries(): Promise<TimeEntry[]>
  getEntriesByDate(date: string): Promise<TimeEntry[]>  // date: YYYY-MM-DD
  getActiveEntry(): Promise<TimeEntry | null>

  // Write operations
  createEntry(entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<TimeEntry>
  updateEntry(id: string, updates: Partial<TimeEntry>): Promise<TimeEntry>
  deleteEntry(id: string): Promise<void>

  // Bulk operations
  exportAll(): Promise<ExportData>
  importAll(data: ExportData): Promise<void>
  clearAll(): Promise<void>

  // Schema
  getVersion(): Promise<number>
  migrate(): Promise<void>
}
```

## Operation Behaviors

### getEntries()
- Returns all entries sorted by `startTime` descending (newest first)
- Returns empty array if no entries exist

### getEntriesByDate(date)
- `date` format: `YYYY-MM-DD` in local timezone
- Returns entries where `localDate(startTime) === date`
- Sorted by `startTime` ascending

### getActiveEntry()
- Returns entry with `status: 'active'`
- Returns `null` if no active entry
- INVARIANT: At most one active entry exists

### createEntry(entry)
- Generates `id` (UUID v4)
- Sets `createdAt` and `updatedAt` to current ISO timestamp
- Validates no overlap with existing entries
- Throws `OverlapError` if overlap detected
- Throws `ActiveEntryExistsError` if creating active entry when one exists

### updateEntry(id, updates)
- Merges `updates` with existing entry
- Updates `updatedAt` timestamp
- Validates no overlap after update
- Throws `NotFoundError` if entry doesn't exist
- Throws `OverlapError` if update causes overlap

### deleteEntry(id)
- Removes entry from storage
- Throws `NotFoundError` if entry doesn't exist

### exportAll()
- Returns `ExportData` with current schema version and all entries
- Sets `exportedAt` to current timestamp

### importAll(data)
- Validates `data.version` compatibility
- Replaces all entries with imported data
- Throws `IncompatibleVersionError` if version unsupported

## Error Types

```typescript
class StorageError extends Error {
  code: string
}

class OverlapError extends StorageError {
  code = 'OVERLAP'
  conflictingEntry: TimeEntry
}

class ActiveEntryExistsError extends StorageError {
  code = 'ACTIVE_EXISTS'
  activeEntry: TimeEntry
}

class NotFoundError extends StorageError {
  code = 'NOT_FOUND'
  entryId: string
}

class IncompatibleVersionError extends StorageError {
  code = 'INCOMPATIBLE_VERSION'
  expected: number
  received: number
}
```
