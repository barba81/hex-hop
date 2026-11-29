# 0001. Rationale

## Context

Hex Hop's React frontend is halfway through a refactor. On 2026-11-29, `tsc` reported 42 errors. Most come from components that call store actions which no longer exist on `useAppStore` (`reorderBlocks` 9 times, plus `insertPalette`, `togglePalette`, `deleteBlock`, `sourceDnd`, `push` and others). Undo is written (`createCommandStore`) but nothing uses it. `initData` saves palette children under the palette's text `id` while the type says the key is a number, and three backend commands take the palette id as a number while the column is `TEXT`.

Two documents disagreed. This spec planned a split into a shared blocks store plus screen stores, and new folder names (`features/clipboard`, `components/layouts`). Meanwhile the code and `AGENTS.md` moved to `features/block-list` and `app/layouts` and kept one `useAppStore`. The store child spec (`0002-zustand-stores.md`) and this file were linked but never written, so nothing settled the store design.

The forces: a single developer with no test suite, so structure and lint rules are the main safety net. A frameless 350×550 window where typing and dragging must feel instant. Local SQLite as the only data source, reached through Tauri `invoke`. And the MVP roadmap: soon an MCP server (a second mode of the same binary) will write to the same database, and the app must refresh when it does. Gradients are out of the MVP.

Not deciding means the build stays red, every new feature lands on a store shape nobody agreed on, and the MCP milestone inherits the mess.

## Options considered

### Folder layout

- **Bulletproof by screen, enforced by ESLint (chosen).** See [0001-bulletproof-structure.md](0001-bulletproof-structure.md). On 2026-11-29 the engineer chose to keep the folder names the code already uses (`block-list`, `app/layouts`, feature `api/` folders) instead of the names first planned. That keeps the refactor focused on stores, with no file moves.
- **Fix in place.** Least churn, but nothing stops features importing each other again.
- **Entities layer (Feature Sliced Design).** A good fit for a shared domain, but an extra layer a small app doesn't need yet.

### Store architecture

**Option 1: one store made of slices.** Keep `useAppStore` and port the missing actions into its slices.
- Pros: one place to look, least code to move, matches the current `AGENTS.md`.
- Cons: screen state (input text, drag source) and block data share one store, so careless selectors redraw the list on every keystroke. `app-store.ts` must import every feature's slice, which bends the one way import rule. Undo per screen has to be bolted on.

**Option 2: shared blocks store plus screen stores (chosen).** `blocks-store`, `settings-store` and `app-status-store` in `src/stores/`. A small UI store and an undo history per feature.
- Pros: each piece of state has one owner. Shared stores import no feature, so the lint rule holds. An MCP refresh later replaces one store. Undo per screen falls out naturally.
- Cons: more files. An undoable action spans a feature action file and a shared store action.

**Option 3: TanStack Query for backend data plus a small Zustand store.**
- Pros: caching, refetching and loading states built in. It's the usual Bulletproof advice.
- Cons: its cache is keyed by query, not by entity, so drag reorder across palettes, undo snapshots and the normalized `blocksById` / `blockPaletteList` shape all work against it. Data is local, so its main strength (network caching) buys little.

### Write timing

- **Always wait for the backend (chosen by the engineer).** Simple, and the screen never shows unsaved data. Drag may feel slightly slower.
- **Mixed (instant moves, waiting creates).** Recommended during the conversation for smoother drags. Not chosen.
- **Always instant with rollback.** Fastest, but creates need temporary ids.

## Rationale

Option 2 wins because the forces point at ownership, not convenience. With no tests, the import rule is what keeps screens from breaking each other, and only Option 2 lets `src/stores/` stay free of feature imports. The MCP milestone needs one place where block data lives so a database change can refresh it, which Option 2 gives directly. Option 1 is cheaper this week but leaves both problems in place. Option 3 solves a network caching problem this app doesn't have and makes undo harder.

On write timing, I recommended instant updates for moves only. The engineer chose to always wait for the backend. That's a sound call for a local SQLite database, where a write usually takes a few milliseconds, so the lag should be hard to notice. It also removes all rollback code. If dragging ever feels slow, moves are the one place to revisit. To make waiting safe, every screen runs its writes through a serial queue, so two fast drags can't save in the wrong order.

Undo stays in memory for now because the MVP's database History table belongs to the MCP design (roadmap M3), where the AI's needs are known. Since in memory undo dies with the app, soft deleted rows are purged at startup.
