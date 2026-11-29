# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hex Hop is a "clipboard for colors": a small, frameless, transparent desktop window (350×550, not resizable, docked top-right on launch). It's built with Tauri 2, using a Rust + SQLite backend and a React 19 + Vite + Tailwind v4 frontend. Users collect colors, palettes (which contain colors) and gradients (layers → stops) as a reorderable list of "blocks".

## Commands

Package manager is **pnpm**.

- `pnpm tauri dev`: run the full desktop app. It starts Vite on fixed port 1420 via `beforeDevCommand`.
- `pnpm dev`: frontend only. Most features call Tauri `invoke`, so they won't work in a plain browser.
- `pnpm build`: `tsc && vite build`. This is the type-check. `npx tsc --noEmit` checks types without building.
- `pnpm tauri build`: production desktop bundle.
- `pnpm lint` / `pnpm lint:fix`: ESLint.
- Backend only: `cargo check` / `cargo build` inside `src-tauri/`.
- The Rust build needs `DATABASE_URL` in the gitignored root `.env`: sqlx checks queries against a real SQLite db at compile time, so a fresh clone won't build the backend without it.

There is no test suite.

## Architecture

### Backend (`src-tauri/`)
- `src/lib.rs` registers every Tauri command in `generate_handler![...]`. A new command must be added there.
- `src/feat/<x>_service/` holds one module per domain (block, color, palette, gradient, color_formula, load_state, color_picker). Each has a `*_service.rs` with the `#[tauri::command]` fns, plus `model/` and `repo/` folders for the sqlx queries.
- `src/infra/db.rs` opens `hex-hop.db` in the app data dir. It enables foreign keys and runs `sqlx::migrate!("./migrations")` at startup. Schema changes go in new timestamped files in `src-tauri/migrations/`.
- `sqlx::migrate!` and the query macros are compile-time, so migration and SQL changes require rebuilding the Rust side.
- The backend stores blocks in a block table that carries order and parent palette. Deletes are soft (`soft_delete_*` / `restore_*`) so undo can work, with `hard_delete_blocks` for permanent removal.

### Frontend (`src/`)
Folders follow the Bulletproof React layout. Imports flow one way, shared → features → app: shared folders never import features, and features never import each other (compose them in `app/`). The one exception is `stores/app-store.ts`, which combines the feature slices.
- `app/`: entry (`main.tsx`), `app.tsx`, the `router.tsx` route table (react-router `createBrowserRouter`), thin route pages in `routes/` that compose features, the title bar in `layouts/app-header/`, and the startup logic in `hooks/use-init-action.ts`.
- `features/<name>/{api,components,hooks,stores,utils}`: `block-list` (the main clipboard screen, index route; it also holds the create-color controls), `gradient-generator`, `settings`. A feature's Tauri `invoke` wrappers go in its `api/`.
- `components/`: shared UI. `ui/` holds the shadcn primitives, plus `drag-and-drop/`, `icons/` and `theme/`.
- `stores/`: global Zustand (`app-store.ts`, `app-status-store.ts`) and `history/`.
- `types/`: domain types shared across features (`block.ts`, `color.ts`, `gradient.ts`, `gradient-enum.ts`, `drag-and-drop.ts`).
- `config/`: constants (`constants.ts`, `color-copy-formulas.ts`). `utils/`: pure helpers used by 2+ features. `lib/`: library setup.
- Move code into a shared folder only once 2+ features use it.
- The window is frameless, so the app draws its own title bar per OS (`app/layouts/app-header/mac-header-button.tsx` / `windows-header-button.tsx`, picked via `@tauri-apps/plugin-os`).

**State.** There is a single Zustand store with immer: `useAppStore` in `src/stores/app-store.ts`. It is composed from slices (`features/block-list/stores/color-block-slice.ts` and `features/settings/stores/settings-slice.ts`). New slices use the `ImmerStateCreator<AppStore, SliceType>` type and must be added to the `AppStore` type and the `create(...)` call.

**Block model.** Blocks are kept normalized:
- `blocksById: Record<blockId, BlockEntity>` holds every block.
- `blockPaletteList: Record<parentId, blockId[]>` holds the ordering. Key `rootBlockId` (from `config/constants.ts`) is the top-level list. Any other key is a palette id whose value is that palette's children.
- `BlockEntity` is a union discriminated by `kind` (`"color" | "palette" | "gradient"`).
- `initData()` in `use-init-action.ts` loads `load_state` from Rust and flattens nested palette blocks into this shape.

**Data flow.** Store actions call the backend first (e.g. `colorApi.addColor` → `create_color`). They then write the returned entity into the store. Entity ids are generated client-side with `nanoid`, and `blockId` comes back from the backend.

**Undo/redo.** `stores/history/history-slice.ts` defines a Command pattern (`{ undo(), redo() }`, both async) and `createCommandStore`. Commands are expected to call the backend's soft-delete/restore commands.

### Current state
The store is mid-refactor: an older single-store design is still commented out in `app-store.ts`. Many components (e.g. `features/block-list/utils/drag-and-drop.ts`, the palette and gradient blocks) still call actions that no longer exist on `AppStore` (`reorderBlocks`, `deleteBlock`, `insertPalette`, …), and `gradient-block.tsx` imports a missing `@/pages/.../delete-block`. As a result, `tsc` currently fails. When fixing these, port the logic into the slices rather than reviving the old store.

## Conventions (enforced by ESLint)
- File names must be **kebab-case** (`unicorn/filename-case`).
- **No relative parent imports** (`../`): use the `@/` alias, which maps to `src/`.
- Unused imports are errors. Prefix intentionally unused vars/args with `_`.
- `react-hooks/exhaustive-deps` is an error. `react/no-unstable-nested-components` is an error.
- Prefer `import type` (`consistent-type-imports`).
- `console.log` warns; `console.warn/error/info` are allowed.
- shadcn components (style `base-vega`, built on `@base-ui/react`) are generated into `@/components/ui`. Icons come from `lucide-react` / `@remixicon/react`.

## Build approach

<TBD, set by /scope>

## Context files

- [src-tauri/AGENTS.md](src-tauri/AGENTS.md) (Rust backend: command and repo patterns, sqlx compile time setup, capabilities)
