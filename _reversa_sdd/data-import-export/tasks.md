# Data Import/Export — Implementation Tasks

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Prerequisites

- [ ] `storageService` with `getData()` / `setData()` available (time-tracking unit)
- [ ] `ExportData` and `IncompatibleVersionError` types defined
- [ ] `getLocalDate()` from timeCalculations available
- [ ] `entriesStore.load()` available for post-import refresh

## Tasks

- [ ] **T-01:** Define `ExportData` interface
  - Origin: `src/lib/types/index.ts:53-59`
  - Done when: Type has version (literal 1), exportedAt (string), entries (TimeEntry[])
  - Confidence: 🟢

- [ ] **T-02:** Implement `storageService.exportAll()`
  - Origin: `src/lib/services/storage.ts:187-200`
  - Done when: Returns ExportData with version=1, current timestamp, all entries; side-effect updates exportedAt in storage
  - Confidence: 🟢

- [ ] **T-03:** Implement `storageService.importAll()`
  - Origin: `src/lib/services/storage.ts:205-219`
  - Done when: Version check, full replacement of entries array, IncompatibleVersionError on mismatch
  - Confidence: 🟢

- [ ] **T-04:** Implement `storageService.mergeImport()` with day-level replacement
  - Origin: `src/lib/services/storage.ts:226-261`
  - Done when: (1) Version check, (2) collects unique import dates, (3) keeps entries for non-import days, (4) merges, (5) returns { added, replaced, daysAffected }
  - Confidence: 🟢

- [ ] **T-05:** Implement export UI handler with file download
  - Origin: `src/routes/+page.svelte:337-349`
  - Done when: Creates Blob with pretty JSON, triggers download with correct filename pattern
  - Confidence: 🟢

- [ ] **T-06:** Implement import UI handler with file picker
  - Origin: `src/routes/+page.svelte:352-373`
  - Done when: Hidden file input (.json), reads file text, calls mergeImport, reloads store, shows alert with stats, resets input
  - Confidence: 🟢

## Test Tasks

- [ ] **TT-01:** Test mergeImport: days in import replaced, other days preserved
- [ ] **TT-02:** Test mergeImport: version mismatch throws IncompatibleVersionError
- [ ] **TT-03:** Test mergeImport: empty import (no entries) changes nothing
- [ ] **TT-04:** Test exportAll: returns correct format with version=1
- [ ] **TT-05:** Test importAll: full replacement works, version check enforced

## Suggested Order

1. **T-01** — Types
2. **T-02** — Export
3. **T-03** — Full import
4. **T-04** — Merge import
5. **TT-01 through TT-05** — Tests
6. **T-05, T-06** — UI handlers

## Gaps Pending (🔴)

- No validation of imported entry structure beyond version check
- No import preview or confirmation beyond browser file picker
- Goals and preferences not included in export/import
