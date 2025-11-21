# Implementation Plan: Clock-In Tracker

**Branch**: `001-clock-in-tracker` | **Date**: 2025-11-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-clock-in-tracker/spec.md`

## Summary

Build a time-tracking Chrome extension with embedded SvelteKit app that allows users to clock in/out, view daily records, edit entries, export data as JSON, and auto-fill external timesheets (Beefor). The app runs entirely within the extension context using shared chrome.storage.

## Technical Context

**Language/Version**: TypeScript 5.x, Svelte 5 with runes
**Primary Dependencies**: SvelteKit (static adapter), UnoCSS, Radix colors (semantic tokens 1-12), date-fns-tz
**Storage**: chrome.storage.local (extension context)
**Testing**: Vitest for unit tests, Playwright for extension E2E
**Target Platform**: Chrome Extension (Manifest V3) with embedded web UI
**Project Type**: Chrome extension with SvelteKit static build
**Performance Goals**: Clock-in action < 2 seconds, UI responsive on 320px+ screens
**Constraints**: Offline-capable (local storage only), extension popup size limits
**Scale/Scope**: Single user, ~1 year of time entries (~365 days × ~3 entries = ~1000 records max)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Compliance |
|-----------|-------------|------------|
| I. Code Quality | Consistent formatting, single responsibility, self-documenting | ✅ ESLint + Prettier enforced, component-based architecture |
| II. Testing Standards | 80% coverage on critical paths, deterministic tests | ✅ Vitest + Playwright, given/when/then naming |
| III. UX Consistency | Design system, loading/error/empty states, WCAG 2.1 AA | ✅ Radix semantic tokens, explicit state handling |
| IV. Performance | < 3s load, < 100ms interactions, no memory leaks | ✅ Static build, minimal runtime, local storage |

**Quality Gates**: ESLint, Prettier, Vitest coverage (80%), TypeScript strict mode

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── lib/
│   ├── components/           # Reusable UI components
│   │   ├── primitives/       # Button, Card, Input, etc.
│   │   ├── Clock.svelte      # Live clock display
│   │   ├── DateSelector.svelte
│   │   ├── DayEntries.svelte
│   │   ├── EntryForm.svelte  # Create/edit time entry
│   │   └── Header.svelte
│   ├── stores/               # Svelte stores (runes)
│   │   ├── entries.svelte.ts # TimeEntry state
│   │   └── ui.svelte.ts      # UI state (selected date, etc.)
│   ├── services/             # Business logic
│   │   ├── storage.ts        # chrome.storage wrapper
│   │   ├── timeCalculations.ts
│   │   └── beefor/           # Beefor integration (P3)
│   ├── types/                # TypeScript interfaces
│   └── utils/                # Helpers (formatDate, etc.)
├── routes/                   # SvelteKit pages
│   └── +page.svelte          # Main app view
├── app.css                   # Global styles + UnoCSS
└── app.html

static/
├── manifest.json             # Chrome extension manifest v3
└── icons/

tests/
├── unit/                     # Vitest unit tests
└── e2e/                      # Playwright extension tests
```

**Structure Decision**: Single SvelteKit project with static adapter, built output served as Chrome extension popup. Component-first architecture with clear separation: primitives → composed components → pages.

## Complexity Tracking

> No constitution violations. Simple architecture with no unnecessary abstractions.
