# Research: Clock-In Tracker

**Date**: 2025-11-21
**Feature**: 001-clock-in-tracker

## Technology Decisions

### 1. SvelteKit Static Build for Chrome Extension

**Decision**: Use SvelteKit with `@sveltejs/adapter-static` to generate static files for the Chrome extension popup.

**Rationale**:
- SvelteKit provides excellent DX with Svelte 5 runes
- Static adapter outputs plain HTML/JS/CSS that works in extension context
- No server needed; all logic runs client-side
- Vite's build system handles bundling efficiently

**Alternatives considered**:
- Plain Vite + Svelte: Less structure, no built-in routing (rejected: less maintainable)
- Vanilla JS: Faster but no reactivity (rejected: harder to maintain state)

### 2. Chrome Storage API for Persistence

**Decision**: Use `chrome.storage.local` for all data persistence.

**Rationale**:
- Shared across extension popup and content scripts
- ~5MB limit sufficient for ~1000 time entries
- Async API with promise support
- Persists across browser restarts

**Alternatives considered**:
- IndexedDB: More complex API, overkill for simple data (rejected)
- localStorage: Not accessible from service workers (rejected)

### 3. UnoCSS with Radix Semantic Tokens

**Decision**: UnoCSS with `unocss-preset-radix` for semantic color tokens (1-12 scale).

**Rationale**:
- Atomic CSS reduces bundle size
- Radix colors provide accessible, consistent theming
- Semantic tokens (gray1-12, primary1-12) enable dark mode
- Works well with Svelte's scoped styles

**Configuration**:
```ts
// uno.config.ts
import { presetRadix } from 'unocss-preset-radix'

export default defineConfig({
  presets: [
    presetUno(),
    presetRadix({
      palette: ['gray', 'blue'], // primary = blue
      aliases: { primary: 'blue' }
    })
  ]
})
```

### 4. Svelte 5 Runes for State Management

**Decision**: Use Svelte 5 runes (`$state`, `$derived`, `$effect`) for reactive state.

**Rationale**:
- Native to Svelte 5, no external dependencies
- Fine-grained reactivity
- Works seamlessly with chrome.storage async operations
- Simple mental model

**Pattern**:
```ts
// entries.svelte.ts
let entries = $state<TimeEntry[]>([])

export const entriesStore = {
  get entries() { return entries },
  async load() { entries = await storage.getEntries() },
  async add(entry: TimeEntry) { ... }
}
```

### 5. Testing Strategy

**Decision**: Vitest for unit tests, Playwright for E2E extension testing.

**Rationale**:
- Vitest: Fast, Vite-native, excellent Svelte support
- Playwright: Can test Chrome extensions via persistent context
- 80% coverage on business logic (time calculations, storage, validation)

**E2E approach**:
```ts
// Load extension in Playwright
const context = await chromium.launchPersistentContext('', {
  headless: false,
  args: [`--load-extension=${extensionPath}`]
})
```

### 6. Chrome Extension Manifest V3

**Decision**: Use Manifest V3 with minimal permissions.

**Rationale**:
- Required for new Chrome extensions
- Service worker for background tasks (auto-close after 9 hours)
- Content scripts only for Beefor integration (P3)

**Permissions needed**:
- `storage` - for chrome.storage.local
- `alarms` - for 9-hour auto-close check
- `host_permissions` for `app.beefor.io` (P3 only)

### 7. Date/Time Handling

**Decision**: Use `date-fns-tz` for timezone-aware date operations.

**Rationale**:
- Lightweight compared to moment.js
- Tree-shakeable
- Handles UTC storage + local display requirement
- ISO 8601 string storage for JSON export compatibility

**Storage format**: ISO 8601 strings (`2025-11-21T09:00:00.000Z`)
**Display format**: User's local timezone

## Open Items (Deferred to P3)

### Beefor Integration

**Status**: Requires reverse-engineering during implementation.

**Approach**:
1. Analyze network requests on app.beefor.io
2. Identify form submission endpoints/payloads
3. Build content script to inject data
4. Test with real Beefor account

**Risk**: Beefor may change their implementation, breaking auto-fill.
