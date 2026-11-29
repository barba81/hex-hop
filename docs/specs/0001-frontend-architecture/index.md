# 0001. Restructure the React frontend with Bulletproof React and split Zustand stores

**Date**: 2026-11-15 (updated 2026-11-29)
**Status**: Accepted

## Summary

The React side of Hex Hop keeps its Bulletproof React layout (one folder per screen, shared code in plain top level folders) and gets a lint rule that stops features from importing each other. The one big Zustand store is split. Your blocks (colors, palettes, gradients) go into one shared store, and each screen keeps its own small store and its own undo history. Every change is saved to the backend first, in order, and only then shown. This also fixes the 42 type errors left over from the earlier half finished store refactor.

## Structure

- [0001-bulletproof-structure.md](0001-bulletproof-structure.md): the folder layout (as the code has it now), the remaining moves, the ESLint boundary rule, and naming rules. Supports the "how is `src/` organized" decision.
- [0002-zustand-stores.md](0002-zustand-stores.md): which stores exist, what each owns, how actions talk to the backend and to undo history, how components read them, and the small backend changes this needs. Supports the "how is state organized" decision.

## Requirements

**User stories**:
- As the developer, I want each screen's code in one place and shared code clearly separated, so that changing one screen can't quietly break another.
- As the developer, I want the shared block data in one store and screen state in small stores, so that the store doesn't grow into a pile of unrelated fields again.
- As a user of Hex Hop, I want everything that works today (and the actions the refactor broke) to keep working, so that the refactor is invisible to me.
- As a user, I want to see when a save fails and to undo my last changes with the keyboard, so that I never lose work without knowing.

**Acceptance criteria**:
- **AC-1**: `pnpm build` (tsc plus vite build) and `cargo check` in `src-tauri/` finish with zero errors.
- **AC-2**: `pnpm lint` finishes with zero errors, and the boundary rule from child 0001 is set to `error`. No file in `src/features/<a>/` imports from `src/features/<b>/`. No file in `src/components`, `src/config`, `src/hooks`, `src/lib`, `src/stores`, `src/types`, `src/utils` or `src/api` imports from `src/features/` or `src/app/`. No file in `src/features/` imports from `src/app/`.
- **AC-3**: The folder layout matches the target tree in child 0001. `src/stores/app-store.ts` and `src/stores/history/history.ts` no longer exist. No feature has an `index.ts` barrel file (a file that only re-exports other files).
- **AC-4**: `blocksById` and `blockPaletteList` exist only in `src/stores/blocks-store.ts`. No feature store holds block entities. Screen state (color input, edited block, open palettes, drag source) lives only in `src/features/block-list/stores/block-list-ui-store.ts`.
- **AC-5**: Outside each store's own file, no code calls a store hook with an inline selector (for example `useBlocksStore((s) => ...)`). Components use the selector hooks and actions each store file exports.
- **AC-6**: In `pnpm tauri dev`, every one of these works and survives a restart: the app loads saved blocks and copy formulas on start; add a color; edit a color; create a palette; rename a palette; open and close a palette; drag to reorder blocks; drag a color into and out of a palette; drag a color onto another color to make a palette; delete a block; clear the clipboard; undo and redo each of these; copy a color using the active copy formula; create, edit, show or hide, and delete a copy formula in settings, and undo each; switch the theme.
- **AC-7**: Undo and redo are per screen. Undo on the block list never reverts a settings change, and undo in settings never reverts a block list change. One color edit session (open editor, change, close) is one undo step.
- **AC-8**: When a backend call fails, the store is left exactly as it was before the action, the error is logged with `console.error`, and a sonner toast says what failed. When an undo or redo fails, the step stays on its list so you can try again.
- **AC-9**: `npx shadcn add <component>` writes the new component into `src/components/ui/`.
- **AC-10**: The active copy formula is saved in SQLite (`app_setting`, key `active_copy_formula_id`) and is still active after a restart.
- **AC-11**: When the active copy formula is deleted or hidden, copy uses the first visible formula by order, and that choice is saved. When no visible formula is left, the setting is removed and copy is disabled.
- **AC-12**: Writes on one screen reach the backend one at a time, in the order you made them, and each move, reorder, delete or restore is saved as one transaction. Two fast drags end in the same order on screen and in the database, and after an undo and a restart the order still matches.
- **AC-13**: If loading blocks fails at startup, the block list shows "Couldn't load your colors" with a Retry button and no create controls. Retry loads the blocks once the cause is fixed.
- **AC-14**: Ctrl+Z and Ctrl+Shift+Z (Cmd on macOS) undo and redo on the current screen, except while focus is in a text field or the color editor is open.
- **AC-15**: Soft deleted blocks and copy formulas are removed from the database when the app starts.
- **AC-16**: Gradients already in the database still load without errors, and the gradient route and gradient blocks are hidden.

## Decision

**Chosen option**: Bulletproof React structure by screen (as the code has it now), plus a shared domain store and small feature stores (option 2 in each child spec).

Keep `src/` in its current Bulletproof folders, enforce the import direction with an ESLint boundary rule, and replace `useAppStore` with `blocks-store`, `settings-store` and `app-status-store` in `src/stores/`, plus one UI store and one undo history per feature, with undoable actions in each feature's `actions/` folder.

**Implementation skills**: `bulletproof-react-patterns` (`grahamcrackers/skills`, `.agents/skills/bulletproof-react-patterns/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`)

## Cross child contract

These hold across both children, so a step in one can't break the other:

- Shared stores in `src/stores/` may import only `src/lib`, `src/types`, `src/config` and `src/utils`. They never import a feature, never import `src/app/`, and never call `invoke`.
- Feature stores live in `src/features/<feature>/stores/` and undoable actions in `src/features/<feature>/actions/`. They may import shared stores, never another feature's store.
- A feature's `invoke` wrappers live in its own `api/` folder (as `AGENTS.md` says). Calls the app layer makes at startup live in `src/api/startup-api.ts`. No component, store or hook calls `invoke` directly.
- The app layer (`src/app/`) is the only place that loads data into several stores at startup (`use-init-action.ts`). It hands `initData` to features as a prop when they need a Retry.

## Build plan

No build approach is recorded for this project yet, so this plan assumes Tracer Bullet (one thin path through every new layer first, then widen). For this refactor that means: create the new stores, push one action (add color) all the way through backend, store, undo and UI, then move the rest. Each step ends with `pnpm build` passing for the files it touched, and can be its own commit.

1. Backend: add the `app_setting` migration, `get_setting`, `set_setting`, `delete_setting`, `restore_color_copy_formula`, `apply_block_changes` (one transaction) and the startup purge. Change `update_color` to save only the color row, add `orders` to `create_palette`, make the position fields of `PaletteUpdateRequest` optional, make `soft_delete_clipboard` skip gradients, and change the palette id to `Option<String>` in every place child 0002 lists. Register the commands in `lib.rs`. Satisfies **AC-1** (Rust side), **AC-8**, **AC-10**, **AC-11**, **AC-12**, **AC-15**, **AC-16**.
2. Shared foundation: fix the palette id types in `src/types/`, add `src/lib/serial-queue.ts`, move `createCommandStore` to `src/stores/history/command-store.ts` with the `{ maxHistory, queue }` options and the keep the step on failure rule, delete `history.ts`, add `src/api/startup-api.ts`. Satisfies **AC-3** (partly), **AC-8** (undo part), **AC-12** (partly).
3. Create `blocks-store`, `settings-store` (with `useActiveCopyFormula`) and slim `app-status-store` (drop `theme`), with their selector hooks. Point `initData` at them, including `loadStatus`. Satisfies **AC-4** (partly), **AC-5** (partly), **AC-10**.
4. Tracer path: create `block-list-ui-store.ts`, `block-list-history.ts` and `actions/add-color.ts`. Switch the color input and the block list to the new hooks, and swap `react-hot-toast` for sonner in `app.tsx`. Add a color, undo it, redo it in the running app. Satisfies **AC-6** (add, undo), **AC-7** (partly), **AC-8**.
5. Port the remaining block list actions (add palette, group into palette, edit session, rename, delete, clear, reorder, move to palette) and rewire `drag-and-drop.ts`, palette and color blocks to them. Delete `app-store.ts` and its slices. After this step `pnpm build` is green. Satisfies **AC-1**, **AC-4**, **AC-5**, **AC-6** (block list items), **AC-7**, **AC-12**.
6. Hide the gradient route and gradient blocks, keeping the `"gradient"` kind in `BlockEntity`. Satisfies **AC-16**.
7. Settings: move `color-settings-actions.ts` into `features/settings/actions/`, add `settings-history.ts`, make every formula change undoable, and save the active formula and its fallback with `set_setting`. Satisfies **AC-6** (settings items), **AC-7**, **AC-10**, **AC-11**.
8. Load error and shortcuts: the error state with Retry (prop from `clipboard-page.tsx`), and `src/hooks/use-undo-redo-shortcuts.ts` used by both screens. Satisfies **AC-13**, **AC-14**.
9. Boundary rule: install `eslint-plugin-import-x` and `eslint-import-resolver-typescript`, add the zones from child 0001 at `warn`, fix what it reports, then switch to `error`. Remove `react-hot-toast`. Satisfies **AC-2**, **AC-3**, **AC-9**.
10. Walk the AC-6 checklist in `pnpm tauri dev`, including a restart. Satisfies **AC-6**, **AC-15**, **AC-16**.

## Consequences

**Positive**:
- A screen's code lives in one folder, and the lint rule keeps it that way.
- Typing in the color input no longer updates the store the block list reads.
- The type errors are fixed in the final design instead of in a store that's about to be replaced.
- The MCP milestone gets one store to refresh when the AI changes the database.
- Undo finally works, per screen, with keyboard shortcuts.

**Negative / tradeoffs**:
- Every change waits for the backend, so a drag shows its result a moment after you drop. On local SQLite this should be hard to notice, but it's the first thing to revisit if dragging feels slow.
- Actions that touch blocks and history now span two files (the shared store action and the feature action), which is more to read than one slice.
- Undo is lost when the app closes, and soft deleted rows are purged on start, so nothing deleted before a restart can come back.
- Two new dev dependencies (`eslint-plugin-import-x`, `eslint-import-resolver-typescript`) and a longer ESLint config.
- There is no test suite, so the AC-6 walk in the running app is the only check that behavior survived.

**Neutral**:
- Bulletproof's usual advice is TanStack Query for server data. This spec deliberately keeps Zustand as the in memory copy of local SQLite (see child 0002).
- `actions/` inside a feature is an addition to Bulletproof's feature folder list.
- The startup purge must run only in the app's `setup`. When the MCP server mode (`hexhop mcp`) is added, it must not run the purge, or it could delete rows the open app can still undo.

## Follow-up

- [ ] Root `AGENTS.md` still describes the single `useAppStore`, the slice pattern and the "Current state" mid refactor note. Run `/sync` after the refactor lands to update it.
- [ ] Record the build approach with `/scope`. This plan assumed Tracer Bullet.
- [ ] Design the database History table with the MCP work (roadmap M3). It replaces in memory undo for AI changes and changes when the startup purge may run.
- [ ] The installed `zustand` skill (`lobehub/lobehub`) documents LobeHub's own internal store conventions, not general Zustand. It does not apply here and may mislead `/develop`. Consider removing it (`npx skills remove zustand`), or replacing it with a general Zustand skill.
- [ ] Add the installed skills to root `AGENTS.md` under `## Agent skills` (`/sync` or `/audit` owns that file).
- [ ] Check that `eslint-plugin-import-x` supports the ESLint version in `package.json` before installing it.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).
