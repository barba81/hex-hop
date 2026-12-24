# Hex Hop

**Clipboard for colors.** A small desktop app for keeping the colors you work with close at hand.

> Hex Hop is being rebuilt, including its database. Expect missing features.

Built with [Tauri 2](https://tauri.app), Rust and SQLite on the backend, and React, TypeScript and Tailwind on the
frontend. macOS is the main target.

## Development setup

### 1. Install the tools

| Tool                | Version         | Install                                                                     |
| ------------------- | --------------- | --------------------------------------------------------------------------- |
| System dependencies |                 | macOS: `xcode-select --install`. Others: [Tauri guide][tauri-prerequisites] |
| Node.js             | 24 (same as CI) | [nodejs.org](https://nodejs.org)                                            |
| pnpm                | 11              | [pnpm.io](https://pnpm.io/installation)                                     |
| Rust                | 1.94 or newer   | [rustup.rs](https://rustup.rs)                                              |

[tauri-prerequisites]: https://tauri.app/start/prerequisites/

Then install the sqlx CLI, which is only used to create new migration files:

```sh
cargo install sqlx-cli --version "^0.9" --no-default-features --features sqlite
```

The Tauri CLI is installed with the project in the next step.

### 2. Install the project

From the project root:

```sh
pnpm install
```

### 3. Start the app

```sh
pnpm tauri dev
```

This starts the frontend and the desktop window together, and creates the database. There is nothing else
to set up. The first run is slow because it compiles all Rust dependencies.

## Database

When the app starts, it creates its SQLite database if there isn't one and runs any new migrations. The code is in
`src-tauri/src/db.rs`. The file name is set in `src-tauri/.env`, which is committed, so never put secrets in it.

On macOS the file is `~/Library/Application Support/simple.hex-hop/hex-hop.db`.

### Change the schema

1. In `src-tauri/`, create a migration: `cargo sqlx migrate add <name>`
2. Write the SQL in the new file in `migrations/`.
3. Restart the app.

Don't edit a migration that is already merged; add a new one.

### Test the database

Write database tests with `#[sqlx::test]`. Each test gets its own empty database with all migrations applied, so tests
never touch the app's data:

```rust
#[sqlx::test]
async fn saves_a_color(db: SqlitePool) {
    // call the real function with &db, then check the result
}
```

Use `sqlx::query` and `sqlx::query_as`, not the `query!` macros. The macros need a database while compiling; these
don't, and the tests check the SQL instead.

## Commands

| Command            | What it does                               |
| ------------------ | ------------------------------------------ |
| `pnpm tauri dev`   | Run the app in development                 |
| `pnpm tauri build` | Build the installable app                  |
| `pnpm test`        | Run the frontend tests                     |
| `cargo test`       | Run the Rust tests (in `src-tauri/`)       |
| `pnpm lint:fix`    | Lint the frontend and fix what is possible |
| `pnpm format`      | Format the code with Prettier              |

Before opening a PR, run the same checks as CI:

```sh
pnpm format:check && pnpm lint && pnpm test && pnpm build
```

```sh
cd src-tauri
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

## Project layout

- `src/` – the React app (frontend)
- `src-tauri/` – the Tauri / Rust backend
- `src-tauri/migrations/` – database migrations
- `_scratch/` – personal helper scripts and notes, **not part of the app** (see its README)

Folders named `_deprecated` hold code from the first version. It is kept for reference and not used by the app.
