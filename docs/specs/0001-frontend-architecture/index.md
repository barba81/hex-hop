# 0001. Restructure the React frontend with Bulletproof React and split Zustand stores

**Date**: 2026-11-15
**Status**: Proposed

## Summary

The React side of Hex Hop gets a new folder layout that follows Bulletproof React: one folder per screen, shared code in plain top level folders, and a lint rule that stops features from importing each other. The one big Zustand store is split. Your blocks (colors, palettes, gradients) go into one shared store everyone uses, and each screen keeps its own small store for things only it cares about, like the text in the color input. The work happens step by step, with the type check and lint passing after every step, and it also fixes the 55 type errors left over from the earlier half finished store refactor.

## Structure

- [0001-bulletproof-structure.md](0001-bulletproof-structure.md): the folder layout, old path to new path mapping, the ESLint boundary rule, and naming rules. Supports the "how is `src/` organized" decision.
- [0002-zustand-stores.md](0002-zustand-stores.md): which stores exist, what each owns, how actions talk to the backend and to undo history, and how components read them. Supports the "how is state organized" decision.

## Requirements

**User stories**:
- As the developer, I want each screen's code in one place and shared code clearly separated, so that changing one screen can't quietly break another.
- As the developer, I want the shared block data in one store and screen state in small stores, so that the store doesn't grow into a pile of unrelated fields again.
- As a user of Hex Hop, I want everything that works today (and the actions the refactor broke) to keep working, so that the refactor is invisible to me.

**Acceptance criteria**:
- **AC-1**: `pnpm build` (tsc plus vite build) finishes with zero errors.
- **AC-2**: `pnpm lint` finishes with zero errors, and the boundary rule from child 0001 is set to `error`. No file in `src/features/<a>/` imports from `src/features/<b>/`. No file in `src/api`, `src/components`, `src/config`, `src/hooks`, `src/lib`, `src/stores`, `src/types` or `src/utils` imports from `src/features/` or `src/app/`. No file in `src/features/` imports from `src/app/`.
- **AC-3**: The folder layout matches the target tree in child 0001. `src/shared/`, `src/features/block-list/`, `src/features/gradient-generator/` and `src/features/settings-page/` no longer exist. No feature has an `index.ts` barrel file (a file that only re-exports other files).
- **AC-4**: `blocksById` and `blockPaletteList` exist only in `src/stores/blocks-store.ts`. No feature store holds block entities. Screen state (color input, edited block, open palettes, drag source) lives only in feature stores.
- **AC-5**: Outside each store's own file, no code calls a store hook with an inline selector (for example `useBlocksStore((s) => ...)`). Components use the selector hooks and actions each store file exports.
- **AC-6**: In `pnpm tauri dev`, every one of these works: the app loads saved blocks and copy formulas on start; add a color; edit a color; create a palette; open and close a palette; drag to reorder blocks; drag a color into and out of a palette; delete a block; undo and redo that delete; copy a color using the active copy formula; create, edit and delete a copy formula in settings; switch the theme.
- **AC-7**: Undo and redo are per screen. Undo on the clipboard screen never reverts a settings change, and undo in settings never reverts a clipboard change.
- **AC-8**: When a backend call fails, the store is left exactly as it was before the action, and the error is logged with `console.error`.
- **AC-9**: `npx shadcn add <component>` writes the new component into `src/components/ui/`.

## Decision

**Chosen option**: Bulletproof React structure by screen, plus a shared domain store and small feature stores (option 2 in each child spec).

Restructure `src/` into Bulletproof's top level folders with one feature per screen, enforced by an ESLint boundary rule, and replace `useAppStore` with `blocks-store`, `settings-store` and `app-status-store` in `src/stores/`, plus one small store per feature for screen state.

**Implementation skills**: `bulletproof-react-patterns` (`grahamcrackers/skills`, `.agents/skills/bulletproof-react-patterns/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`)

## Cross child contract

These hold across both children, so a step in one can't break the other:

- Shared stores in `src/stores/` may import only `src/api`, `src/lib`, `src/types`, `src/config` and `src/utils`. They never import a feature, so the boundary rule in child 0001 holds.
- Feature stores and feature actions live in `src/features/<feature>/stores/` and `src/features/<feature>/actions/`. They may import shared stores, never another feature's store.
- The app layer (`src/app/`) is the only place allowed to orchestrate several stores at startup (`use-init-action.ts`).
- Every `invoke` call goes through a file in `src/api/`. No component, store or hook calls `invoke` directly.

## Build plan

No build approach is recorded for this project yet, so this plan assumes Tracer Bullet (one thin path through every new layer first, then widen). For a refactor that means: put the new skeleton and shared stores in their final place first, push the clipboard screen through them end to end, then move the remaining screens. Each step ends with `pnpm build` and `pnpm lint` passing, and can be its own commit.

1. Add the boundary tooling: install `eslint-plugin-import-x` and `eslint-import-resolver-typescript`, add the zones from child 0001 at `warn` level (existing cross imports would fail at `error`). Satisfies **AC-2** (partly).
2. Create the shared foundation with no behavior change: `src/types/` (move entity types and `ColorCopyFormula`), `src/lib/color/` (move color format, naming, gradient CSS and copy formula helpers), `src/lib/history/command-store.ts` (move `createCommandStore` and `Command`), `src/config/constants.ts` (move `const-data.ts`), `src/api/` (move `color-api`, `color-formula-api`, add `blocks-api`, `palette-api`, `gradient-api` for the invoke calls still made directly). Update imports. Satisfies **AC-3** (partly), **AC-1** (partly).
3. Create `src/stores/blocks-store.ts`, `settings-store.ts` and `app-status-store.ts` as specified in child 0002, including every block action the broken code expects (`reorderBlocks`, `moveBlockToPalette`, `addPalette`, `softDeleteBlocks`, `restoreBlocks`, `loadBlocks`). Point `use-init-action.ts` at them. Satisfies **AC-4** (partly), **AC-6** (load on start).
4. Create `src/features/clipboard/` from `block-list`: move components, rename `useAddColorToClipboard.ts`, move the drag and drop service and the `drag-and-drop` components out of `shared` into the feature, add `stores/clipboard-ui-store.ts`, `stores/clipboard-history.ts`, and `actions/` for the undoable commands. Rewire every broken caller to the new stores and selector hooks. Delete `app-store.ts`. After this step `pnpm build` is green. Satisfies **AC-1**, **AC-4**, **AC-5** (clipboard), **AC-6** (clipboard items), **AC-7** (clipboard side), **AC-8**.
5. Create `src/features/gradient-editor/` from `gradient-generator`, with anything the clipboard also uses already moved to shared in step 2. Satisfies **AC-2** (partly), **AC-3** (partly).
6. Create `src/features/settings/` from `settings-page` plus the sub pages now in `src/app/routes/settings-page/`. Formula reads and writes go through `settings-store`; undoable settings actions use `stores/settings-history.ts`. Satisfies **AC-5** (settings), **AC-6** (settings items), **AC-7** (settings side).
7. Create `src/features/palette-generator/` and `src/features/import-export/` by moving the stub page content out of `src/app/routes/`. Route files stay thin wrappers. Satisfies **AC-3** (partly).
8. Flatten the rest of `src/shared/`: `ui/` to `src/components/ui/`, icons and `icon-mapper` to `src/components/icons/`, theme provider and toggle to `src/components/theme/`, app header to `src/components/layouts/app-header/`. Update `components.json` aliases. Delete the empty `i18n/index.ts` and the commented out `history.ts`. Remove `src/shared/`. Satisfies **AC-3**, **AC-9**.
9. Switch the boundary rule from `warn` to `error`, run `pnpm lint` and `pnpm build`, and walk the AC-6 checklist in `pnpm tauri dev`. Satisfies **AC-1**, **AC-2**, **AC-6**.

## Consequences

**Positive**:
- A screen's code lives in one folder, and the lint rule keeps it that way.
- Typing in the color input no longer updates the store the whole block list subscribes to.
- The 55 type errors are fixed in the final design instead of in a store that's about to be replaced.

**Negative / tradeoffs**:
- Nearly every import path in `src/` changes. Any open branch built on the old paths will conflict heavily, so merge or rebase other branches before you start.
- Two new dev dependencies (`eslint-plugin-import-x`, `eslint-import-resolver-typescript`) and a longer ESLint config.
- Actions that touch blocks and history now span two files (the shared store action and the feature command), which is more to read than one slice.
- There is no test suite, so the AC-6 walk in the running app is the only check that behavior survived.

**Neutral**:
- Bulletproof's usual advice is TanStack Query for server data. This spec deliberately keeps Zustand as the cache of local SQLite (see child 0002).
- `src/api/` is not a standard Bulletproof folder (it usually puts API calls inside features). It's here because shared stores need it.
- `actions/` inside a feature is also an addition to Bulletproof's feature folder list.

## Follow-up

- [ ] Root `AGENTS.md` describes the old layout (`shared/`, `block-list`, the "Current state" mid refactor note). Run `/sync` after the refactor lands to update it.
- [ ] Record the build approach with `/scope`. This plan assumed Tracer Bullet.
- [ ] Decide whether a failed backend call should show a toast. Today both `react-hot-toast` and `sonner` are installed; pick one and remove the other.
- [ ] The installed `zustand` skill (`lobehub/lobehub`) documents LobeHub's own internal store conventions (their types package and `replica` engine), not general Zustand. It does not apply here and may mislead `/develop`. Consider removing it (`npx skills remove zustand`), or replacing it with a general one such as `jezweb/claude-skills` `zustand-state-management`.
- [ ] Add the installed skills to root `AGENTS.md` under `## Agent skills` (`/sync` or `/audit` owns that file).
- [ ] The shadcn CLI may offer an MCP server mode; this wasn't confirmed. Check the shadcn docs if you want live component lookups.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).
