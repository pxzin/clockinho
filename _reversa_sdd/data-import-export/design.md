# Data Import/Export — Technical Design

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Interface

### storageService (import/export methods)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `exportAll()` | `()` | `Promise<ExportData>` | Returns all entries + metadata |
| `importAll()` | `(data: ExportData)` | `Promise<void>` | Full replacement |
| `mergeImport()` | `(data: ExportData)` | `Promise<{ added, replaced, daysAffected }>` | Day-level merge |

## Main Flow: Export

1. User clicks "Export" → `handleExport()` → `+page.svelte:337` 🟢
2. `storageService.exportAll()` reads all data → `storage.ts:187-200` 🟢
3. Sets `exportedAt` in stored data (side effect) and persists → `storage.ts:193-194` 🟢
4. Returns `{ version: 1, exportedAt, entries }` 🟢
5. UI creates Blob with pretty-printed JSON → `+page.svelte:340` 🟢
6. Creates temporary `<a>` element, triggers download → `+page.svelte:342-345` 🟢
7. Filename: `clockinho-export-${ISO.slice(0,10)}.json` 🟢
8. Revokes object URL after click 🟢

## Main Flow: Merge Import

1. User clicks "Import" → triggers hidden file input → `+page.svelte:354-356` 🟢
2. File selected → `handleImport(e)` reads file as text → `+page.svelte:358` 🟢
3. `JSON.parse(text)` parses import data 🟢
4. `storageService.mergeImport(data)` called → `storage.ts:226-261` 🟢
5. Version check: `data.version !== CURRENT_VERSION` → throws `IncompatibleVersionError` 🟢
6. Collects unique dates from import: `importDays = Set<YYYY-MM-DD>` → `storage.ts:238-241` 🟢
7. Filters existing entries: keeps only entries NOT on import days → `storage.ts:244-246` 🟢
8. Merges: `data.entries = [...keptEntries, ...importData.entries]` → `storage.ts:253` 🟢
9. Persists merged data 🟢
10. Returns stats: `{ added, replaced, daysAffected }` 🟢
11. `entriesStore.load()` reloads UI state → `+page.svelte:367` 🟢
12. Alert shows results → `+page.svelte:368` 🟢
13. File input reset → `+page.svelte:372` 🟢

## Alternative Flows

- **Full import (`importAll`):** Replaces entire entries array with import data. Version check same. Called programmatically but not exposed in UI. → `storage.ts:205-219` 🟢
- **Parse error:** `JSON.parse` throws → caught, alert shown → `+page.svelte:370` 🟢
- **Version mismatch:** `IncompatibleVersionError` thrown → caught, alert shown 🟢

## Dependencies

| Component | How Used |
|-----------|----------|
| `storageService` | Core export/import logic |
| `entriesStore.load()` | Refresh UI after import |
| `getLocalDate()` | Date extraction for day-level grouping |
| Browser File API | `file.text()` for reading import |
| Browser Blob/URL API | Download creation for export |

## Design Decisions

| Decision | Code Evidence | Confidence |
|---------|---------------|------------|
| Day-level merge (not ID-based) | ADR-001, `storage.ts:226-261` | 🟢 |
| UI defaults to merge, not full replace | `+page.svelte:366` calls `mergeImport` | 🟢 |
| Export updates stored exportedAt | `storage.ts:193-194` — side effect | 🟢 |
| File input hidden, triggered by button | `+page.svelte:377-383` | 🟢 |
| Pretty-printed JSON (indent=2) | `+page.svelte:340` — `JSON.stringify(data, null, 2)` | 🟢 |

## Risks and Gaps

- 🟡 **No import validation beyond version:** Imported entries are not validated for required fields, types, or overlap consistency. Malformed entries could corrupt storage.
- 🟡 **No import preview:** User cannot see what will be replaced before confirming.
- 🟡 **No undo for import:** Once merged, original data for replaced days is lost.
- 🟡 **Monthly goals not included:** Export/import only handles entries. Goals and preferences are not backed up.
- 🟡 **File size not checked:** Large import files could exceed storage quota.
