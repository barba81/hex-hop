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

## Acceptance-criteria coverage
- AC-1 (Rust side): `cargo check`
- AC-8: formula restore step (the frontend part comes in steps 2, 4 and 5)
- AC-10, AC-11: setting steps
- AC-12: `apply_block_changes` and `update_color` steps
- AC-15: purge on restart
- AC-16: clipboard skips gradients
