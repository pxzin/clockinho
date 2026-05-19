# ADR-004: Svelte 5 Runes Store Pattern

> Retroactive ADR extracted from code patterns by Reversa Detective
> Confidence: 🟡 INFERRED (architectural pattern, no single decision commit)

## Status

Accepted (foundational decision)

## Context

Clockinho uses Svelte 5 with its new reactivity system ("runes"). State management needed to be structured for multiple domain areas (entries, preferences, goals, UI state) while maintaining reactive updates.

## Decision

All stores follow a consistent pattern:

1. **Factory function** or **module-level `$state`** creates reactive state
2. **Exported singleton** object with getter properties for read access + async methods for mutations
3. **Reactivity trigger** via array/object spread: `entries = [...entries]` to force Svelte's fine-grained reactivity to detect the change
4. **Persistence** through an async service layer (storageService or direct chrome.storage)
5. **Error state** managed locally within each store as a `$state<string | null>`

### Variant A: Module-Level State (entriesStore, uiStore)
```typescript
let entries = $state<TimeEntry[]>([]);
export const entriesStore = {
  get entries() { return entries; },
  async load() { ... }
};
```

### Variant B: Factory Function (preferencesStore, monthlyGoalsStore)
```typescript
function createPreferencesStore() {
  let preferences = $state<UserPreferences>(defaultPreferences);
  return { get preferences() { return preferences; }, ... };
}
export const preferencesStore = createPreferencesStore();
```

## Consequences

**Positive:**
- Consistent, predictable state management across the application
- Encapsulation: consumers interact via getters and methods, not raw state
- Works well with Svelte 5's `$derived` for computed values in components

**Negative:**
- No formal store abstraction/base class — each store is independently implemented
- The spread-for-reactivity pattern (`entries = [...entries]`) is a Svelte 5-specific idiom that could be missed during maintenance
- Error handling is per-store rather than centralized
