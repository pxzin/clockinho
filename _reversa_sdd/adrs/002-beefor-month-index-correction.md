# ADR-002: Beefor Month Index Correction (0-indexed → 1-indexed)

> Retroactive ADR extracted from Git history by Reversa Detective
> Confidence: 🟢 CONFIRMED (from commit `2ee4418`)

## Status

Accepted (implemented in commit `2ee4418`, 2025-12-04)

## Context

JavaScript `Date.getMonth()` returns 0-indexed months (0 = January, 11 = December). The Beefor timesheet system uses 1-indexed months in its DD/MM/YYYY date format. The original `triggerAutoFillMonth` function passed the month directly from the UI (0-indexed) to the content script, which then formatted it as DD/MM/YYYY — resulting in dates one month behind (e.g., January data appearing in December's rows).

## Decision

Added `+1` conversion in `beefor/index.ts` when sending the month to the content script, and updated the JSDoc to clearly document that the parameter is 0-indexed (matching JS Date convention) while the message payload is 1-indexed (matching Beefor's format).

## Consequences

**Positive:**
- Beefor auto-fill now targets the correct month
- API boundary clearly documented with index convention

**Negative:**
- The conversion happens in the service layer, which means the content script still receives 1-indexed months — any future caller must be aware of this contract

## Evidence

- Commit: `2ee4418` — "fix: improve date selector, Beefor month index, and import merge logic"
- Diff: `month` → `month: month + 1` in `triggerAutoFillMonth`
- JSDoc changed from `@param month - Month (1-12)` to `@param month - Month (0-indexed, 0 = January)`
