# Data Import/Export

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Overview

JSON-based export and import of time entries with day-level merge semantics. Export produces a downloadable JSON file; import reads a JSON file and replaces entries for the imported days while preserving other days.

## Responsibilities

- Export all entries as downloadable JSON file 🟢
- Full import (replaces all entries) 🟢
- Merge import (day-level replacement, preserves unaffected days) 🟢
- Version compatibility check on import 🟢
- Report import statistics (added, replaced, daysAffected) 🟢

## Business Rules

- **BR-01:** Export format: `{ version: 1, exportedAt: ISO, entries: TimeEntry[] }`. 🟢
- **BR-02:** Export filename: `clockinho-export-YYYY-MM-DD.json`. 🟢
- **BR-03:** Import must have version matching `CURRENT_VERSION` (1). Throws `IncompatibleVersionError` otherwise. 🟢
- **BR-04:** Merge replaces entire calendar days: all entries for days present in import are deleted, import entries for those days inserted. Days not in import are preserved. 🟢
- **BR-05:** Full import (`importAll`) replaces the entire entries array. 🟢
- **BR-06:** Export updates `exportedAt` timestamp in stored data as side effect. 🟢
- **BR-07:** UI uses merge import (not full import) as default. 🟢

## Functional Requirements

| ID | Requirement | Priority | Acceptance Criterion |
|----|------------|----------|---------------------|
| RF-01 | Export all entries as JSON file | Must | File downloads with correct name and content |
| RF-02 | Merge import with day-level replacement | Must | Imported days replaced, other days intact |
| RF-03 | Version validation on import | Must | IncompatibleVersionError for version != 1 |
| RF-04 | Full import (replace all) | Should | Entire entries array replaced |
| RF-05 | Report import statistics | Should | Returns { added, replaced, daysAffected } |
| RF-06 | File picker for import | Must | Browser file input, accepts .json |

## Non-Functional Requirements

| Type | Inferred Requirement | Code Evidence | Confidence |
|------|---------------------|---------------|------------|
| Data integrity | Day-level atomic replacement | `storage.ts:244-253` | 🟢 |
| Compatibility | Version field for future schema changes | `storage.ts:206-211` | 🟢 |

## Acceptance Criteria

```gherkin
Scenario: Successful export
  Given entries exist in storage
  When the user clicks Export
  Then a JSON file named "clockinho-export-YYYY-MM-DD.json" is downloaded
  And the file contains version=1, exportedAt, and all entries

Scenario: Merge import replaces days
  Given existing entries for Jan 15 and Jan 16
  And import file contains entries for Jan 15 only
  When the user imports the file
  Then Jan 15 entries are replaced with import entries
  And Jan 16 entries are preserved unchanged
  And result shows daysAffected=1

Scenario: Import rejects wrong version
  Given an import file with version=2
  When the user imports the file
  Then IncompatibleVersionError is thrown
  And no data is modified

Scenario: Import with JSON parse error
  Given an invalid JSON file
  When the user imports the file
  Then an error alert is shown
  And no data is modified
```

## Priority (MoSCoW)

| Requirement | MoSCoW | Justification |
|------------|--------|---------------|
| Export (RF-01) | Must | Only backup mechanism |
| Merge import (RF-02) | Must | Primary import mode |
| Version check (RF-03) | Must | Prevents data corruption |
| Full import (RF-04) | Should | Available but not exposed in UI by default |
| Statistics (RF-05) | Should | User feedback |
| File picker (RF-06) | Must | Required for import UX |

> **Note [Reviewer]:** Goals and preferences are intentionally excluded from export/import for now. User confirmed this is an accepted simplification with plans for future implementation (RF-07: export goals, RF-08: export preferences — both `Could` priority).

## Code Traceability

| File | Function / Class | Coverage |
|------|-----------------|----------|
| `src/lib/services/storage.ts:187-261` | `exportAll`, `importAll`, `mergeImport` | 🟢 |
| `src/routes/+page.svelte:337-373` | Export/import UI handlers | 🟢 |
| `src/lib/types/index.ts:53-59` | `ExportData` interface | 🟢 |
| `src/lib/types/index.ts:108-117` | `IncompatibleVersionError` class | 🟢 |
