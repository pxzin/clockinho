# Data Model: Clock-In Tracker

**Date**: 2025-11-21
**Feature**: 001-clock-in-tracker

## Entities

### TimeEntry

Represents a single clock-in/out work period.

```typescript
interface TimeEntry {
  id: string                    // UUID v4
  startTime: string             // ISO 8601 UTC (e.g., "2025-11-21T09:00:00.000Z")
  endTime: string | null        // ISO 8601 UTC, null if currently active
  status: 'complete' | 'incomplete' | 'active'
  createdAt: string             // ISO 8601 UTC
  updatedAt: string             // ISO 8601 UTC
}
```

**Validation Rules**:
- `startTime` MUST be a valid ISO 8601 date string
- `endTime` MUST be null OR greater than `startTime`
- `status`:
  - `active`: Entry has no endTime (currently clocked in)
  - `complete`: Entry has endTime set by user
  - `incomplete`: Entry was auto-closed after 9 hours
- Only ONE entry can have `status: 'active'` at any time
- Entries MUST NOT overlap (startTime/endTime ranges must be disjoint)

**State Transitions**:
```
[create] → active
active → complete (user clocks out)
active → incomplete (auto-close after 9 hours)
incomplete → complete (user edits to confirm)
complete → complete (user edits times)
any → [delete]
```

### DailyRecord (Derived)

Computed aggregation of TimeEntry for a specific date. Not stored directly.

```typescript
interface DailyRecord {
  date: string                  // Date in YYYY-MM-DD format (local timezone)
  entries: TimeEntry[]          // Entries for this day (by startTime local date)
  totalMinutes: number          // Sum of all entry durations
  hasIncomplete: boolean        // True if any entry is 'incomplete'
  hasActive: boolean            // True if any entry is 'active'
}
```

**Derivation Logic**:
- Group entries by `localDate(startTime)`
- Calculate `totalMinutes` = sum of `(endTime - startTime)` for complete/incomplete entries
- Active entries use `now - startTime` for display (not stored)

### UserPreferences

User configuration for theme and auto clock-in/out behavior.

```typescript
interface UserPreferences {
  theme: 'light' | 'dark' | 'system'     // UI theme preference
  autoClockIn: {
    enabled: boolean
    time: string | null                   // HH:MM format (local time), e.g., "09:00"
    weekdays: number[]                    // 0=Sunday, 1=Monday, ..., 6=Saturday
  }
  autoClockOut: {
    enabled: boolean
    time: string | null                   // HH:MM format (local time), e.g., "18:00"
  }
}
```

**Default Values**:
```typescript
const defaultPreferences: UserPreferences = {
  theme: 'dark',
  autoClockIn: { enabled: false, time: null, weekdays: [1, 2, 3, 4, 5] },
  autoClockOut: { enabled: false, time: null }
}
```

**Validation Rules**:
- `time` must be in HH:MM format (24-hour)
- `weekdays` must contain values 0-6 only
- Auto clock-in only triggers if not already clocked in
- Auto clock-out only triggers if currently clocked in

### StorageSchema

Root structure stored in `chrome.storage.local`.

```typescript
interface StorageSchema {
  entries: TimeEntry[]          // All time entries
  preferences: UserPreferences  // User preferences
  version: number               // Schema version for migrations
  exportedAt?: string           // Last JSON export timestamp
}
```

**Storage Key**: `clockinho_data`

**Migration Strategy**:
- `version: 1` is initial schema
- Future changes increment version and include migration function

## Computed Values

### Duration Calculation

```typescript
function calculateDuration(entry: TimeEntry): number {
  const start = new Date(entry.startTime).getTime()
  const end = entry.endTime
    ? new Date(entry.endTime).getTime()
    : Date.now()
  return Math.floor((end - start) / 60000) // minutes
}
```

### Overlap Detection

```typescript
function hasOverlap(newEntry: TimeEntry, existing: TimeEntry[]): boolean {
  const newStart = new Date(newEntry.startTime).getTime()
  const newEnd = newEntry.endTime
    ? new Date(newEntry.endTime).getTime()
    : Date.now()

  return existing.some(entry => {
    if (entry.id === newEntry.id) return false
    const start = new Date(entry.startTime).getTime()
    const end = entry.endTime
      ? new Date(entry.endTime).getTime()
      : Date.now()
    return newStart < end && newEnd > start
  })
}
```

## JSON Export Format

```typescript
interface ExportData {
  version: 1
  exportedAt: string            // ISO 8601
  entries: TimeEntry[]
}
```

Example:
```json
{
  "version": 1,
  "exportedAt": "2025-11-21T18:30:00.000Z",
  "entries": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "startTime": "2025-11-21T09:00:00.000Z",
      "endTime": "2025-11-21T12:30:00.000Z",
      "status": "complete",
      "createdAt": "2025-11-21T09:00:00.000Z",
      "updatedAt": "2025-11-21T12:30:00.000Z"
    }
  ]
}
```
