# Deprecated backend

The Rust backend from the first version of Hex Hop. **Not compiled**: nothing in `src-tauri/src/`
uses it, so it can't break the build. Kept on purpose to reuse code from.

| Looking for                                    | Where                                                  |
| ---------------------------------------------- | ------------------------------------------------------ |
| Full list of old commands                      | `src/lib.rs`                                           |
| Old database schema                            | `migrations/`                                          |
| Load everything at startup                     | `src/feat/load_state/`                                 |
| Colors, palettes, gradients                    | `src/feat/{color,palette,gradient}_service/`           |
| Order, move, soft delete, restore (undo)       | `src/feat/block_service/`                              |
| Copy formulas                                  | `src/feat/color_formula_service/`                      |
| Key/value settings                             | `src/feat/setting_service/`                            |
| Color names                                    | `src/infra/data_seed.rs`, `data/color-name.csv`        |
| Database setup + cleanup of soft deleted rows  | `src/infra/db.rs`                                      |
| Color picker (never worked, always errors)     | `src/feat/color_picker.rs`                             |
| Even older schema, from tauri-plugin-sql       | `migrations_v0.rs`                                     |

`.sqlx/` is the saved query data for the old queries.

Rules:

- Don't build on it from here. Copy what you need into `src-tauri/src/` and simplify it on the way.
- New code: one file per feature, SQL directly in the command. Share a function only when two places need it.
- Add a command only when the UI calls it.
- The old data is still in `hex-hop.db`. The app now uses `hex-hop-v2.db`.
- The frontend that used these commands is in `src/features/_deprecated/`.
