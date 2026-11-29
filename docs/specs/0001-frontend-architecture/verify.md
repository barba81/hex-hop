# Verify: frontend architecture refactor · spec 0001 · updated 2026-11-29
_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## Step 1: backend

### Commands
- [x] `cargo check` in `src-tauri/` → finishes with zero errors → AC-1
- [x] `sqlx migrate info` (with `DATABASE_URL` from `.env`) → `20261129120000/installed app setting` → AC-10

### Manual (devtools console in `pnpm tauri dev`, using `window.__TAURI__.core.invoke` or the app's `invoke`)
_Verified 2026-11-29 by a scratch harness that ran the real `init_database` and command functions on a throwaway database, twice to stand in for a restart. Not yet run through IPC from the webview._
- [x] `set_setting { key: "active_copy_formula_id", value: "<id>" }`, restart the app, `get_setting { key: "active_copy_formula_id" }` → returns `"<id>"` → AC-10
- [x] `delete_setting { key: "active_copy_formula_id" }`, then `get_setting` → returns `null` → AC-11
- [x] `delete_color_copy_formula`, then `restore_color_copy_formula { colorFormulaId }` → the formula is back in `get_all_color_copy_formula` → AC-8
- [x] `apply_block_changes` with `{ restore, moves: [{ blockId, parentPaletteId: "<palette id>" }], orders, softDelete }` → `load_state` shows all four changes → AC-12
- [x] `apply_block_changes` with a valid move plus a `parentPaletteId` that doesn't exist (foreign key fails) → nothing changes, not even the valid parts → AC-12
- [x] `update_color` with new r, g, b → the color changes, its block keeps its order and parent → AC-12
- [x] Soft delete a block and a copy formula, restart → both rows are gone from the database for good (a palette takes its children with it) → AC-15
- [x] With a gradient saved, `soft_delete_clipboard` → the returned ids don't include the gradient's block, and `load_state` still loads the gradient → AC-16

## Step 5: block list actions

### Commands
- [x] `pnpm build` → tsc and vite build finish with zero errors → AC-1 (frontend)
- [x] Search `src/` for `app-store`, `useAppStore`, `color-block-slice`, `settings-slice` → no matches → AC-3, AC-4
- [x] Search outside the store files for `use(Blocks|Settings|AppStatus|BlockListUi|BlockListHistory)Store(` → no matches → AC-5

### UI / manual (`pnpm tauri dev`)
- [x] ⋮ → Add new palette → an empty "New palette" appears at the top. Undo → gone. Redo → back at the top. Restart → still there → AC-6, AC-7
- [x] Palette → Edit → type a new name → ✓ → the name shows. Restart → kept. Undo → old name. Redo → new name → AC-6, AC-7
- [x] Click a palette's chevron → it opens and shows its colors. Click again → it closes → AC-6
- [x] Drag a top level color to another spot → it lands there. Restart → same order. Undo → back where it was → AC-6, AC-12
- [x] Drag a color onto a palette block → it goes to the end of that palette. Drag a color onto a line inside an open palette → it lands at that line. Drag a color from a palette onto a top level line → it leaves the palette. Restart → all three kept → AC-6, AC-12
- [ ] Drag a palette onto a line inside another open palette, or onto a color → no drop highlight, nothing changes → AC-6 (drag rules)
- [x] Drag two blocks quickly one after the other → both moves land. Restart → the order matches the screen → AC-12
- [ ] Color → Edit → change R and the name → wait a moment → ✓ → the color shows the new values. Undo once → both changes revert together. Redo → both come back → AC-6, AC-7
- [ ] Color → Edit → change R → ✕ → the color shows its old values, and Undo has no new step for it → AC-7
- [ ] Edit a color (✓), then drag it to a new spot, then Undo once → only the move is undone; the color keeps its new values → AC-7
- [x] Delete a palette that holds three colors → it and its colors vanish. Undo → all back in the same order. Restart → still there → AC-6, AC-7
- [ ] Open a palette, Edit a color inside it and change R, then delete that palette from its menu → the editor closes and the palette goes. Undo → the palette comes back. Undo again → the color's edit reverts → AC-7
- [x] ⋮ → Clear All → the list is empty. Undo → every block is back in order. Restart → still there → AC-6, AC-7
- [ ] Make `apply_block_changes` fail (for example, rename it in `lib.rs` for one run), then drag a block → nothing moves, the toast says "Couldn't move the block. Try again.", the console shows the error → AC-8
- [ ] Settings → the copy formula list still shows every formula, and the editor shows the active one → AC-6 (read only until step 7)

### Not built in this step
- Drop a color on a color (make a palette) is switched off. The spec's `create_palette` contract can't save the new palette's position in the top level list; waiting on `/architect` → AC-6 (group item)

## Step 6: hide gradients

### Commands
- [x] `pnpm build` → zero errors → AC-1
- [x] Search `src/` for `gradientsEnabled` → it is `false` in `config/constants.ts`, and it gates the `/gradient` route, the settings `gradient-block` route, the header menu entry, the settings Gradient tab and `useChildBlockIds` → AC-16

### UI / manual (`pnpm tauri dev`)
- [x] Before starting, put one gradient block in the db (top level, and one inside a palette), for example with an older build or by inserting rows → setup for the steps below
- [x] Start the app → the list loads with no error toast and no console error, and the gradient blocks are not shown (top level or inside the palette) → AC-16
- [x] The palette's top bar shows only its colors, no gradient strip → AC-16
- [x] Open the title bar menu → Clipboard, Palette, Settings, Export are there, Gradient is not → AC-16
- [x] Settings → the tabs are Color, Palette, Danger, with no Gradient tab → AC-16
- [x] If the db holds only gradients → the empty clipboard page shows → AC-16
- [x] Drag a color to the line right after where a hidden gradient sits, then restart → the color keeps the spot you dropped it in → AC-12, AC-16
- [x] ⋮ → Clear All, then flip `gradientsEnabled` to `true` for one run → the gradients are still there (the clipboard skipped them) → AC-16

## Step 7: settings

### Commands
- [x] `pnpm build` → zero errors → AC-1
- [x] Search `src/` for `color-settings-actions` → no matches, the actions live in `features/settings/actions/` → AC-3

### UI / manual (`pnpm tauri dev`, Settings → Color)
- [ ] Click a formula row → it gets the outline and the editor shows it. Restart → the same formula is still active → AC-10
- [ ] Click a formula row, then copy a color on the block list → it copies with that formula → AC-6, AC-10
- [ ] Click + → a visible "New format" with `#RRGGBB` appears at the end. Undo → gone. Redo → back at the end. Restart → still there → AC-6, AC-7
- [ ] Click the eye on a formula that isn't active → it fades. Undo → visible again. Redo → faded. Restart → still faded → AC-6, AC-7
- [ ] Click the eye on the active formula → the outline moves to the first visible formula by order. Restart → that one is still active → AC-11
- [ ] Delete the active formula (trash icon in the editor) → it's gone and the first visible formula is active. Undo → it's back at its old place in the list, and the fallback stays active. Restart → still the same → AC-6, AC-7, AC-11
- [ ] Hide every formula → nothing has the outline, the editor says "Select one color formula", and copy on the block list is disabled. Restart → still disabled → AC-11
- [ ] Make a settings change, then go to the block list and press its Undo → only block list steps undo. Back in settings, Undo → only the settings step undoes → AC-7
- [ ] Click the eye twice quickly → it ends up as it started, and Undo twice walks back through both clicks → AC-12 (settings queue)
- [ ] Make `update_color_copy_formula` fail (rename it in `lib.rs` for one run), click the eye → nothing changes, the toast says "Couldn't save the copy format. Try again.", the console shows the error → AC-8

### Not built in this step
- Editing a formula's name or text: `updateFormula(formula)` exists and is undoable, but the settings screen has no edit fields yet (the pencil icon does nothing). Needs a UI design → AC-6 (edit item)

## Step 8: load error and shortcuts

### Commands
- [x] `pnpm build` → zero errors → AC-1
- [x] `npx eslint` on the changed files → zero errors → AC-2

### UI / manual (`pnpm tauri dev`)
- [x] Make `load_state` fail (rename it in `lib.rs` for one run) → the block list shows "Couldn't load your colors" and a Retry button, with no header actions and no create controls. The console shows the error → AC-13
- [x] Do the same with `get_all_color_copy_formula`, then with `get_setting` → the same error screen each time → AC-13
- [x] On the error screen, fix the cause, then click Retry → the blocks and copy formulas load and the create controls come back → AC-13
- [x] On the block list, add a color, then press Ctrl+Z (Cmd+Z on macOS) → it's gone. Press Ctrl+Shift+Z → it's back → AC-14
- [x] Type in the color input and press Ctrl+Z → only the text in the input changes, no block step is undone → AC-14
- [ ] Open the color editor on a color, press Ctrl+Z → nothing is undone. Close the editor, press Ctrl+Z → the whole edit session undoes as one step → AC-7, AC-14
- [x] In Settings → Color, hide a formula, press Ctrl+Z → it's visible again. Ctrl+Shift+Z → hidden again. No block list step changes → AC-7, AC-14
- [x] On a QWERTZ keyboard layout, press the key labeled Z with Ctrl → it undoes (the shortcut follows the key label, not its position) → AC-14

## Step 9: boundary rule

### Commands
- [x] `pnpm lint` → 0 errors (warnings are fine) → AC-2
- [x] In `eslint.config.js`, `import-x/no-restricted-paths` is set to `'error'` with the five zones from child 0001 → AC-2
- [x] Add a scratch file `src/stores/zz-probe.ts` that imports `@/features/block-list/components/block-list`, run `npx eslint src/stores/zz-probe.ts` → `import-x/no-restricted-paths` error. Do the same from `src/features/settings/` importing `@/features/block-list/...`, and from `src/features/block-list/` importing `@/app/...` → error each time. Delete the scratch files → AC-2
- [x] `pnpm build` → zero errors → AC-1
- [x] `src/stores/app-store.ts` and `src/stores/history/history.ts` don't exist, and `find src/features -name "index.ts*"` prints nothing → AC-3
- [x] `react-hot-toast` is gone from `package.json`, and searching `src/` for it finds nothing → AC-2 (cleanup)
- [ ] `npx shadcn add separator` (or any component you don't have yet) → the file lands in `src/components/ui/` and its `cn` import resolves. Remove it again if you don't want it → AC-9

### UI / manual (`pnpm tauri dev`)
- [ ] Open the color picker popover in the create color controls → it's styled as before (its extra `globals.css` import was removed; `app.tsx` still loads the file) → AC-6

## Acceptance-criteria coverage
- AC-1 (frontend): `pnpm build` (step 5)
- AC-3, AC-4, AC-5: old store and inline selector searches (step 5)
- AC-6, AC-7 (block list items except group into palette): step 5 manual steps
- AC-12 (frontend): step 5 drag and restart steps
- AC-1 (Rust side): `cargo check`
- AC-8: formula restore step (the frontend part comes in steps 2, 4 and 5)
- AC-10, AC-11: setting steps
- AC-12: `apply_block_changes` and `update_color` steps
- AC-15: purge on restart
- AC-16: clipboard skips gradients
- AC-16 (frontend): step 6 steps (gradients load, route and blocks hidden)
- AC-6, AC-7 (settings items except edit), AC-10, AC-11 (frontend): step 7 manual steps
- AC-13, AC-14: step 8 manual steps
- AC-2, AC-3, AC-9: step 9 commands
