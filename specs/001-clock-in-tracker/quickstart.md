# Quickstart: Clock-In Tracker

**Date**: 2025-11-21
**Feature**: 001-clock-in-tracker

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Chrome browser (for extension testing)

## Setup

```bash
# Clone and install
cd clockinho
pnpm install

# Start development server
pnpm dev
```

## Development Commands

```bash
pnpm dev          # Start Vite dev server (http://localhost:5173)
pnpm build        # Build static files for extension
pnpm preview      # Preview production build
pnpm test         # Run Vitest unit tests
pnpm test:e2e     # Run Playwright extension tests
pnpm lint         # Run ESLint
pnpm format       # Run Prettier
pnpm check        # Run svelte-check
```

## Loading Extension in Chrome

1. Run `pnpm build`
2. Open `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `build/` directory

## Project Structure Overview

```
src/
├── lib/
│   ├── components/       # UI components (see contracts/components.md)
│   ├── stores/           # Svelte 5 runes stores
│   ├── services/         # Business logic + storage
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Helper functions
├── routes/
│   └── +page.svelte      # Main app
└── app.css               # Global styles

static/
├── manifest.json         # Chrome extension manifest v3
└── icons/

tests/
├── unit/                 # Vitest tests
└── e2e/                  # Playwright tests
```

## Key Files Reference

| File | Purpose |
|------|---------|
| `src/lib/types/index.ts` | TypeScript interfaces (see data-model.md) |
| `src/lib/services/storage.ts` | Chrome storage wrapper (see contracts/storage-api.md) |
| `src/lib/stores/entries.svelte.ts` | Time entry state management |
| `static/manifest.json` | Extension configuration |
| `uno.config.ts` | UnoCSS + Radix colors setup |

## Design Tokens (Radix)

```css
/* Semantic color usage */
.bg-gray1      /* Background base */
.bg-gray2      /* Background subtle */
.bg-gray3      /* Background interactive */
.text-gray12   /* Text primary */
.text-gray11   /* Text secondary */
.bg-primary9   /* Primary action background */
.text-primary11 /* Primary action text */
```

## Testing a Feature

1. **Unit test** (services/utils):
   ```bash
   pnpm test src/lib/services/storage.test.ts
   ```

2. **Component test** (with Vitest + testing-library):
   ```bash
   pnpm test src/lib/components/Clock.test.ts
   ```

3. **E2E test** (extension popup):
   ```bash
   pnpm build && pnpm test:e2e
   ```

## Common Tasks

### Add a new component

1. Create `src/lib/components/MyComponent.svelte`
2. Export from `src/lib/components/index.ts`
3. Add component contract to `specs/001-clock-in-tracker/contracts/components.md`
4. Write unit test in `tests/unit/components/MyComponent.test.ts`

### Modify data model

1. Update types in `src/lib/types/index.ts`
2. Update storage service if needed
3. Increment schema version and add migration
4. Update `specs/001-clock-in-tracker/data-model.md`
