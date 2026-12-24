# Hex Hop

Desktop app: a clipboard for colors. React + TypeScript in `src/`, Tauri 2 + Rust + SQLite in `src-tauri/`.
We are rebuilding it mostly from scratch, including the database. Keep it simple.

## Deprecated code

- Old code is parked in `src-tauri/_deprecated/`, `src/features/_deprecated/` and `src/components/_deprecated/`.
- When rebuilding a feature, check there first (each backend and feature folder has a README). Copy what is useful and simplify it.
- Never import from it or build on top of it.
- `_scratch/` is personal notes, not part of the app.

## Rust (`src-tauri/`)

- One file per feature: structs, SQL and commands together. No service / repo / model folders.
- Write SQL directly in the command. Share a function only when two places need it.
- No generic `E: sqlx::Executor` functions. Take `&SqlitePool` or `&mut SqliteConnection`.
- Add a command only when the UI calls it. Prefer one `save_x` over separate create, update and restore commands.
- Several writes that belong together go in one transaction.
- Commands return `AppResult<T>` (`src/infra/error.rs`, uses `thiserror`). New kinds of errors are new `AppError` variants. No `unwrap()` or `expect()` outside startup.
- Schema changes are new files in `migrations/`. Never edit a migration that is already merged.
- Use the checked macros (`query!`, `query_as!`). After changing a query, run `cargo sqlx prepare` and commit `.sqlx/`.

## Frontend (`src/`)

- Layers: shared code → `features/` → `app/`. Features don't import each other. ESLint checks this for shared code
  and app imports; a new feature needs its own zone in `eslint.config.js`.
- `invoke()` calls go in an `api/` file, not in components.
- Import with `@/...`, never `../`. File names are kebab-case.
- Await promises or mark them with `void`.
- UI: shadcn components on Base UI (not Radix) in `components/ui/`, Tailwind, lucide icons.

### State: Zustand

- Shared state lives in `src/stores/<name>-store.ts`. State only one component needs stays in `useState`.
- The store holds state only. Actions are plain exported functions next to it that call `setState`.
- Components read through small exported hooks (`useView()`), one value each, not the whole store.
- `src/stores/view-store.ts` is the example to follow.

## Checks

Run before saying something is done. CI runs the same.

```sh
pnpm format:check && pnpm lint && pnpm test && pnpm build
```

```sh
cd src-tauri
cargo fmt --check
SQLX_OFFLINE=true cargo clippy --all-targets -- -D warnings
SQLX_OFFLINE=true cargo test
```

Use pnpm, not npm or yarn.
