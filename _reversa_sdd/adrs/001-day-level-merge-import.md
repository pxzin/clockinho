# ADR-001: Day-Level Merge Import Strategy

> Retroactive ADR extracted from Git history by Reversa Detective
> Confidence: 🟢 CONFIRMED (from commit `2ee4418`)

## Status

Accepted (implemented in commit `2ee4418`, 2025-12-04)

## Context

The original import merge strategy was **ID-based**: each imported entry replaced an existing entry with the same UUID, or was added as new if no matching ID existed. This worked for re-importing the same data but failed when entries had been re-created with new IDs (e.g., re-exported from another device or after a data reset).

## Decision

Changed merge import to **day-level replacement**: all existing entries for calendar days present in the import file are deleted, and all import entries for those days are inserted. Days not in the import are left untouched.

## Consequences

**Positive:**
- Simpler mental model: "import replaces entire days"
- Works regardless of entry IDs
- Safe for re-importing corrected timesheets
- Returns meaningful stats: `{ added, replaced, daysAffected }`

**Negative:**
- Cannot selectively import individual entries for a day — it's all-or-nothing per day
- If the import file has a partial day (e.g., only morning entries), the afternoon entries on that day are lost

## Evidence

- Commit: `2ee4418` — "fix: improve date selector, Beefor month index, and import merge logic"
- Diff shows `storage.ts` changing from `existingMap = new Map(entries.map(e => [e.id, e]))` to `importDays = new Set<string>()` with day-based filtering
