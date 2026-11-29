# Zustand stores (shared blocks store plus screen stores)

## Summary

Your block data (colors, palettes, gradients) lives in one shared `blocks-store` that only holds data and never talks to the backend. Each screen keeps its own small store for things only it needs (the color input text, which block is open, what is being dragged) and its own undo history. Every change is saved to the backend first, one at a time in order, and only then shown on screen. If a save fails, nothing on screen changes and a toast tells you.

## Decision

**Chosen option**: Option 2: a shared domain store plus small feature stores, with undoable actions in each feature's `actions/` folder.

Options considered (short; the full reasoning is in [rationale.md](rationale.md)):
- **Option 1: one store made of slices** (today's `useAppStore`). Least churn, but screen state and block data share one store, and `app-store.ts` must import every feature.
- **Option 2: shared blocks store plus screen stores (chosen).** Clear ownership, the import rule holds, and a later MCP refresh replaces one store.
- **Option 3: TanStack Query for backend data plus a small Zustand store.** Built in refetching, but undo, drag reorder and the normalized block lists fight its cache model on a local SQLite file.

Calls made inside this decision (pick, why, runner up):
- **Write timing: always wait for the backend, then update the store.** Your choice. The screen never shows unsaved data, and AC-8 holds without rollback code. Runner up: instant updates for moves, rejected by you.
- **One serial write queue per screen.** Writes, undo and redo on a screen run one after another, so each starts from the last saved result. Runner up: disabling input while saving, which drops clicks silently.
- **One transactional backend command for block structure changes** (`apply_block_changes`). Every move, reorder, delete and restore is sent as one call that fully succeeds or fully fails, so a failure never leaves the database half changed (AC-8). Runner up: one small command per change, which can fail halfway.
- **`blockPaletteList` is keyed by the palette's text `id`.** The database column `block.parent_palette_id` is `TEXT` and references `palette.id`. The top list keeps `rootBlockId` (`"-1"`). Runner up: key by the palette's `blockId` number, which would need a lookup on every backend call.
- **Shared stores have plain synchronous actions only.** All backend calls and undo pushes live in feature `actions/`, so `src/stores/` imports no feature. Runner up: async actions inside `blocks-store`, which would need to know which screen's history to push to.
- **Keep `immer`** for `blocks-store` (nested list updates); the other stores are flat and use plain `set`.
- **Theme leaves `app-status-store`.** `ThemeProvider` already owns it in localStorage.
- **Purge soft deleted rows in Rust at app start**, after migrations, in the app's `setup`. Undo history is in memory, so after a restart nothing can bring them back. Runner up: a frontend call in `initData`, which runs later and only covers blocks.

## Store design

### Stores and what each owns

| Store | File | State | Used by |
|---|---|---|---|
| blocks (shared) | `src/stores/blocks-store.ts` | `blocksById: Record<number, BlockEntity>` (key: `blockId`) · `blockPaletteList: Record<string, number[]>` (key: palette `id` or `rootBlockId`; value: child `blockId`s, newest first) · `loadStatus: "loading" \| "ready" \| "error"` | block list now, MCP refresh later |
| settings (shared) | `src/stores/settings-store.ts` | `copyFormulas: ColorCopyFormula[]` (renamed from `copyCopyFormulas`) · `activeCopyFormulaId: string \| null` | block list copy list, settings |
| app status (shared) | `src/stores/app-status-store.ts` | `appInFocus` · `unSavedStatus` (`theme` removed) | header |
| block list screen | `src/features/block-list/stores/block-list-ui-store.ts` | `inputColor` · `lastValidColor` · `isColorValid` · `colorMode` · `editedBlockId: number \| null` · `openPalettes: Record<string, true>` · `sourceDnd` (the dragged block, or `null`) | block list only |
| block list undo | `src/features/block-list/stores/block-list-history.ts` | `createCommandStore({ maxHistory, queue })` instance | block list only |
| settings undo | `src/features/settings/stores/settings-history.ts` | `createCommandStore({ maxHistory, queue })` instance | settings only |

None of this state is saved by the frontend. Open palettes and undo history reset on every start. The active copy formula is saved in SQLite (see backend changes).

### Shared store actions (plain, synchronous, no backend calls)

`blocks-store`:
- `setAll(blocks: BlockEntity[])`: flattens the `load_state` tree (the logic now in `initData`) into `blocksById` and `blockPaletteList`, and sets `loadStatus` to `"ready"`.
- `setLoadStatus(status)`.
- `insertBlock(entity, parentKey, index)`: adds the entity and puts its `blockId` at `index` in `blockPaletteList[parentKey]`. A palette entity also gets an empty list under its `id`.
- `updateBlock(blockId, patch)`: merges fields into an existing entity.
- `moveBlock(blockId, toParentKey, toIndex)`: removes the id from its current list and inserts it at the new place.
- `removeBlocks(blockIds): BlocksSnapshot`: removes the entities and their list positions (a palette takes its children with it) and returns a snapshot.
- `restoreBlocks(snapshot: BlocksSnapshot)`: puts a snapshot back exactly where it was.

`BlocksSnapshot = { entities: BlockEntity[]; positions: { blockId: number; parentKey: string; index: number }[]; childLists: Record<string, number[]> }`. `entities` includes the children of any removed palette.

`settings-store`: `setFormulas(list)`, `upsertFormula(formula)`, `removeFormula(id)`, `setActiveCopyFormulaId(id | null)`.

`app-status-store`: unchanged apart from removing `theme`. `unSavedStatus` is set by the queues (see below).

### Selector hooks (the only way components read stores)

Each store file exports these. Components never call a store hook with an inline selector (AC-5). Selectors that return several fields use `useShallow`.

| Store | Hooks |
|---|---|
| blocks | `useBlock(blockId)` · `useChildBlockIds(parentKey)` · `useRootBlockIds()` · `useBlocksLoadStatus()` |
| settings | `useCopyFormulas()` · `useEnabledCopyFormulas()` · `useActiveCopyFormula()` |
| app status | `useAppInFocus()` · `useUnsavedStatus()` |
| block list screen | `useColorInputState()` · `useEditedBlockId()` · `useIsEditing(blockId)` · `useIsPaletteOpen(paletteId)` · `useSourceDnd()` · plus its plain setters (`setInputColor`, `setEditBlock`, `togglePalette`, `setSourceDnd`) |
| histories | `useCanUndo()` · `useCanRedo()` and `undo()` / `redo()` |

`useActiveCopyFormula()` returns the formula whose id is `activeCopyFormulaId` when it exists and is enabled, else the first enabled formula by `formulaOrder`, else `null`. When it returns `null`, copy buttons are disabled.

### Feature actions (async, undoable)

Every action runs inside its screen's queue: `queue.run(async () => { ... })`. It reads the store and computes its backend payload **inside** the task, never at the moment it was queued, so it always starts from the last saved state. Pattern: call the backend through the feature's `api/`, then update the shared store with the result, then push a command `{ label, undo, redo }` to the screen history. On a thrown error: log with `console.error`, show the toast `Couldn't <label>. Try again.`, change nothing.

**Order rule.** Whenever a list changes, the action sends the order of the **whole** list as `block_order = list.length - index` (newest first means the highest number first). When a block moves between lists, both lists are sent. All of it goes in one `apply_block_changes` call.

**Drag rules.** Only colors can be dropped into a palette or onto another color. A palette can only be reordered in the root list, never dropped into a palette or onto a color. A palette whose last color leaves stays as an empty palette.

`src/features/block-list/actions/`:

| Action | Label | Backend calls | Store update | Undo / redo |
|---|---|---|---|---|
| `addColor(input, parentKey)` | add the color | `create_color` | `insertBlock(entity, parentKey, 0)` | `apply_block_changes { softDelete: [blockId] }` + `removeBlocks` / `apply_block_changes { restore: [blockId], orders }` + `restoreBlocks` |
| `addPalette()` | add the palette | `create_palette` (no children) | `insertBlock(palette, rootBlockId, 0)` | same as `addColor` |
| `groupIntoPalette(targetBlockId, draggedBlockId)` (drop a color on a color) | make the palette | `create_palette { name, parentPaletteId, blockIds, orders }`, one transaction | `insertBlock` palette at the target's index, `moveBlock` both colors into it | undo: `apply_block_changes { moves: both colors back, orders, softDelete: [paletteBlockId] }` + store reverse / redo: `apply_block_changes { restore: [paletteBlockId], moves: both colors in, orders }` reusing the same palette entity |
| `editColor` (one edit session) | change the color | `update_color` (color row only), debounced 300 ms while the editor is open, plus a final save on close | `updateBlock` after each save | one step pushed when the editor closes, only if the color changed and the block still exists: `update_color` with the opening values / with the closing values |
| `renamePalette(paletteId, name)` | rename the palette | `update_palette_summary { id, blockId, name }` | `updateBlock` | write old name / new name |
| `deleteBlocks(blockIds)` | delete | `apply_block_changes { softDelete: ids plus the children of any palette among them }` | `removeBlocks` (keep snapshot) | undo: `apply_block_changes { restore: every id in the snapshot, orders for every affected list }` + `restoreBlocks(snapshot)` / redo: delete again |
| `clearClipboard()` | clear the clipboard | `soft_delete_clipboard` (returns ids; skips gradient blocks while gradients are hidden) | `removeBlocks(ids)` | same as `deleteBlocks` |
| `reorderBlock(blockId, toIndex)` | move the block | `apply_block_changes { orders }` | `moveBlock` | move back / move again |
| `moveToPalette(blockId, toParentKey, toIndex)` (a color into or out of a palette) | move the color | `apply_block_changes { moves: [{ blockId, parentPaletteId }], orders }` | `moveBlock` | move back / move again |

Not undoable (screen state only): `setInputColor`, `setEditBlock`, `togglePalette`, `setSourceDnd`.

**Edit session and deletes.** If `deleteBlocks` or `clearClipboard` includes `editedBlockId`, the action first closes the edit session (sends any pending debounced save and pushes its step), then deletes. Undo then takes you back through the delete first, then the edit.

`src/features/settings/actions/` (moved from `stores/color-settings-actions.ts`):

| Action | Label | Backend calls | Undo / redo |
|---|---|---|---|
| `createFormula()` | add the copy format | `create_color_copy_formula` with `formulaName "New format"`, `formula "#RRGGBB"`, `formulaOrder` = highest existing + 1, `enabled true`, `iconId null`, `id crypto.randomUUID()` | `delete_color_copy_formula` / `restore_color_copy_formula` |
| `updateFormula(formula)` (edit or show/hide) | save the copy format | `update_color_copy_formula` | write old / new |
| `deleteFormula(id)` | delete the copy format | `delete_color_copy_formula` | `restore_color_copy_formula` / delete again |
| `setActiveFormula(id)` | pick the copy format | `set_setting("active_copy_formula_id", id)` | not undoable (a selection, not data) |

After `deleteFormula`, or a hide that hits the active formula, the action applies the `useActiveCopyFormula` rule. If it finds a formula, it saves its id with `set_setting`. If none is left, it calls `delete_setting("active_copy_formula_id")` and sets the store to `null` (AC-11).

### Undo history and the queue

- `createCommandStore` moves from `src/stores/history/history-slice.ts` to `src/stores/history/command-store.ts`. It takes `{ maxHistory, queue }` and runs `undo()` and `redo()` inside `queue.run`. The commented out `src/stores/history/history.ts` is deleted.
- Pushing a new step clears the redo list. A step leaves the undo list only after its `undo()` succeeds. If `undo()` or `redo()` throws, the step stays where it was, and a toast says "Couldn't undo. Try again." (or "Couldn't redo. Try again.").
- `maxHistory` stays at 50 (`config/constants.ts`) for each list. The oldest step drops off silently.
- `createSerialQueue()` lives in `src/lib/serial-queue.ts` (both features use it). `run(task)` chains each task onto the previous one and returns its result. A failed task does not block the next one. The queue takes an `onBusyChange(busy)` callback, and both screens' queues use it to set `unSavedStatus` to true while any task is waiting or running, and false when both are empty.

### Startup, load errors and shortcuts

- `initData` (app layer) sets `loadStatus` to `"loading"`, then calls `load_state`, `get_all_color_copy_formula` and `get_setting("active_copy_formula_id")` through `src/api/startup-api.ts` together. Only when all three succeed does it call `setAll`, `setFormulas` and `setActiveCopyFormulaId`. If any one fails, it sets `loadStatus` to `"error"` and logs, and Retry runs all three again.
- The block list shows "Couldn't load your colors" and a Retry button when `loadStatus` is `"error"`, and hides the create controls. The route page `app/routes/clipboard-page.tsx` passes `onRetry={initData}` to the feature, so the feature never imports `app/`.
- `src/hooks/use-undo-redo-shortcuts.ts` (both features use it) listens for `keydown`. Ctrl+Z undoes and Ctrl+Shift+Z redoes on Windows and Linux, and Cmd is used instead of Ctrl on macOS (from `@tauri-apps/plugin-os`). It ignores events whose target is an `input`, `textarea` or `contenteditable` element. Each screen calls it with its own history and an `enabled` flag; the block list passes `editedBlockId === null`, so shortcuts are off while the color editor is open.

### Backend changes

- **Migration** `src-tauri/migrations/<timestamp>_app_setting.sql`: `CREATE TABLE app_setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);`
- **New commands** (registered in `lib.rs`):
  - `get_setting(key) -> Option<String>`, `set_setting(key, value)` (insert or replace), `delete_setting(key)`.
  - `restore_color_copy_formula(color_formula_id)` (sets `deleted = 0`).
  - `apply_block_changes(changes)` with `changes = { restore: Vec<i64>, moves: Vec<{ blockId: i64, parentPaletteId: Option<String> }>, orders: Vec<ReorderBlockUpdateModel>, softDelete: Vec<i64> }`. Runs in one transaction in this order: restore, moves, orders, soft delete. Any failure rolls all of it back. The client always sends the full id lists (a palette's children are listed explicitly), so there is no hidden cascade.
- **Changed commands**:
  - `update_color` updates only the `color` row. It no longer calls `update_block`, so saving a color never changes its position. `ColorUpdateModel` drops `block_order` and `parent_palette_id`.
  - `create_palette` takes an optional `orders: Vec<ReorderBlockUpdateModel>` and applies them in the same transaction as the insert and `set_up_blocks_to_palette`.
  - `update_palette_summary`: `PaletteUpdateRequest` makes `block_order` and `parent_palette_id` optional; the command uses only `id`, `block_id` and `name`.
  - `soft_delete_clipboard` skips blocks that have a `gradient` row while gradients are hidden.
  - `update_blocks_parent`, `update_block_order` and `restore_blocks` stay registered for now, but the new frontend uses `apply_block_changes` instead.
- **Palette id type fix (text everywhere).** Change `Option<i64>` to `Option<String>` for the palette id in all of these: `block_service.rs` (`update_blocks_parent`, `get_block_ids`), `block_update_model.rs` (`BlockUpdateModel`), `repo/create_repo.rs`, `repo/update_repo.rs` (three functions), `color_service.rs` (`create_color`), `color_create_model.rs`, `gradient_service_request.rs`, `palette_create_model.rs`, `palette_service.rs` (`create_palette`). Frontend types follow: `PaletteEntitySummary.id: string`, `ColorData.parentPaletteId?: string`, `ColorRequest.parentPaletteId?: string`.
- **Startup purge** in `setup` after `init_database`: delete `block` rows with `deleted = 1` and `color_copy_formula` rows with `deleted = 1`. This relies on the foreign keys (`ON DELETE CASCADE`, with `PRAGMA foreign_keys` on) to remove the matching color, palette and gradient rows, and the children of purged palettes. That cascade is intended.
- **Gradients**: no new commands. The `"gradient"` kind stays in `BlockEntity` so saved data loads. The gradient route and gradient blocks are hidden in the UI.

### Value sourcing

| Action | Value | Source |
|---|---|---|
| `addColor` | `blockId` | returned by `create_color` |
| `addColor` | `id` | `nanoid()` on the client |
| `addColor` | `name` | `getSmartColorName(color)` |
| `addColor` | r, g, b, alpha | parsed from `inputColor` with culori |
| `addColor` / `addPalette` | list position | index 0 (newest first, matches the backend's `MAX(block_order) + 1` and `ORDER BY block_order DESC`) |
| `addPalette` / `groupIntoPalette` | palette name | `"New palette"` |
| `groupIntoPalette` | palette's parent | always `rootBlockId` (`parentPaletteId: null`), since palettes can't nest |
| every list change | `block_order` values | `list.length - index` for every block in each affected list, computed inside the queued task |
| `renamePalette` | `blockId` | the palette entity in `blocksById` |
| `deleteBlocks` | child ids of a deleted palette | `blockPaletteList[palette.id]` |
| `deleteBlocks` undo | old positions | the `BlocksSnapshot` returned by `removeBlocks` |
| `editColor` undo | opening values | snapshot taken when `setEditBlock(blockId)` opens the editor |
| `createFormula` | defaults | the values in the settings actions table |
| any failure | toast text | `Couldn't <label>. Try again.` with the action's label |
| copy | which formula | `useActiveCopyFormula()` rule above |
| startup | active formula id | `get_setting("active_copy_formula_id")`, `null` when missing |
| header | `unSavedStatus` | both queues' `onBusyChange` |
| shortcuts | Ctrl or Cmd | `platform()` from `@tauri-apps/plugin-os` |

### Key invariants

- Only `blocks-store` holds block entities and their order.
- Shared stores import nothing from `src/features/` or `src/app/`, and never call `invoke`.
- A store changes only after the backend call it depends on has succeeded.
- At most one write per screen talks to the backend at any moment, and every structural block change is one transaction.
- Every id in any `blockPaletteList` value exists in `blocksById`, and every palette in `blocksById` has a list under its `id`.
- Palettes never contain palettes.
- Undo and redo never call a `create_*` command. They only restore, move, update or soft delete existing rows, so the ids in later history steps stay valid.

### Critical test scenarios

- Add a color, drag it into a palette, undo twice: the color is gone, and after a restart it's still gone (verifies AC-6, AC-7).
- Drag twice quickly: both moves are saved in order and the list matches after a restart (verifies AC-12).
- Delete a palette with three colors, undo, restart: the palette and its three colors are back in the same order (verifies AC-6, AC-7).
- Drop a color on a color, undo, redo, then undo a later move: the same palette id comes back each time, and nothing points at a missing block (verifies AC-6, AC-7).
- Edit a color, move it, undo once: only the move is undone, and the color stays at its new values (verifies AC-7).
- Make one backend command fail (for example rename it) and add a color: the list does not change, the toast says "Couldn't add the color. Try again.", and the console has the error (verifies AC-8).
- Delete the active copy formula, then hide every formula: copy first uses the first visible formula, then is disabled, and the same holds after a restart (verifies AC-10, AC-11).
- Make `load_state` fail: the error screen with Retry shows, and Retry loads everything once the cause is fixed (verifies AC-13).
- Press Ctrl+Z while typing in the color input, and again with the color editor open: no block action is undone either time (verifies AC-14).
