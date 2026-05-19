# ADR-005: Randomized Time Generation for Beefor Auto-Fill

> Retroactive ADR extracted from Git history by Reversa Detective
> Confidence: 🟢 CONFIRMED (from commit `98b54ac`)

## Status

Accepted (implemented in commit `98b54ac`, 2026-01-07)

## Context

When auto-filling the Beefor timesheet for days without Clockinho data, the system needs to generate plausible work times. Using exact configured times (e.g., always 09:00–18:00) looks artificial and could raise questions.

## Decision

Introduced a configurable `randomnessThresholdMinutes` (0–60, default: 30) that adds random offsets to generated times:

- **Work start:** `workStartTime - random(0..threshold)`
- **Work end:** `workEndTime + random(0..threshold)`
- **Lunch start:** `12:00 ± random(-15..+15)` minutes
- **Lunch end:** lunch start + configured break duration

The randomness is applied via `applyRandomOffset()` which clamps results to the 00:00–23:59 range.

## Consequences

**Positive:**
- Generated timesheets look more natural and realistic
- User controls the degree of variation
- Consistent with the two-entry workday pattern (morning + afternoon)

**Negative:**
- Non-deterministic: the same day generates different times each invocation
- Randomness is uniform distribution, not normal — no tendency toward the mean
- Lunch variation (±15min) is hardcoded, not configurable

## Evidence

- Commit: `98b54ac` — "feat: Enhance time management features with user preferences and randomization"
- `timeCalculations.ts:176-199` — `applyRandomOffset` function
- `content-beefor.js:83-99` — generated work times
- `+page.svelte:166-224` — local auto-fill day with randomization
