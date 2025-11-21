# Clockinho

A Chrome extension for tracking work hours with clock-in/out functionality.

## Features

- Quick clock-in/out with one click
- View daily time entries with totals
- Manual entry creation and editing
- Export data as JSON
- 9-hour auto-close for forgotten entries
- Offline-capable (local storage only)

## Development

### Prerequisites

- Node.js 18+
- pnpm

### Setup

```bash
pnpm install
pnpm dev
```

### Commands

```bash
pnpm dev        # Start development server
pnpm build      # Build for production
pnpm check      # Run type checking
pnpm lint       # Run ESLint
pnpm test:run   # Run tests
```

## Chrome Extension Installation

1. Run `pnpm build`
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the `build` directory

## Tech Stack

- SvelteKit with static adapter
- Svelte 5 with runes
- TypeScript
- UnoCSS with Radix colors
- Vitest for testing

## License

MIT
