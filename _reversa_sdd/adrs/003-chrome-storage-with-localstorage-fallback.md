# ADR-003: Chrome Storage with localStorage Fallback

> Retroactive ADR extracted from code patterns by Reversa Detective
> Confidence: 🟡 INFERRED (no single commit — pattern present since initial implementation)

## Status

Accepted (foundational decision)

## Context

Clockinho is a Chrome extension but also needs to run as a standalone web application during development (via SvelteKit dev server). Chrome extension APIs (`chrome.storage.local`) are not available outside the extension context.

## Decision

All storage access points use a runtime detection pattern:

```typescript
if (typeof chrome !== 'undefined' && chrome.storage?.local && chrome.runtime?.id) {
  // Chrome extension path
} else {
  // localStorage fallback for web/dev
}
```

This pattern is replicated in three independent locations:
- `storage.ts` (entries)
- `preferences.svelte.ts` (user preferences)
- `monthlyGoals.svelte.ts` (monthly goals)

## Consequences

**Positive:**
- Seamless development experience — `npm run dev` works without mocking Chrome APIs
- Same codebase for extension and potential web deployment

**Negative:**
- Detection logic duplicated in 3 files (not abstracted into a shared utility)
- `localStorage` has different size limits (typically ~5MB per origin) than `chrome.storage.local` (5MB per extension)
- No shared detection utility means detection logic could drift between files
- `background.js` does NOT use this pattern — it accesses `chrome.storage.local` directly, which is correct since it only runs in the extension context

## Evidence

- `storage.ts:47`, `preferences.svelte.ts:7-8`, `monthlyGoals.svelte.ts:7-8` — all use identical detection pattern
- `background.js` — uses `chrome.storage.local` directly without fallback
