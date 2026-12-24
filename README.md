<div align="center">
  <img src="src-tauri/icons/icon.png" alt="Hex Hop icon" width="128" />
  <h1>Hex Hop</h1>
  <p><strong>Clipboard for colors.</strong></p>
</div>

## Getting started

You need:

- [Node.js](https://nodejs.org) 24
- [pnpm](https://pnpm.io/installation) 12
- [Rust](https://rustup.rs) 1.94 or newer
- The [Tauri system dependencies](https://tauri.app/start/prerequisites/) (on macOS: `xcode-select --install`)

Then run this in the project folder:

```sh
pnpm install
pnpm tauri dev
```

That's it. The app creates its database on the first start. The first run takes a while because it compiles all the Rust
code.

## Adding a migration

Install the sqlx CLI once:

```sh
cargo install sqlx-cli --version "^0.9" --no-default-features --features sqlite
```

Then create a migration, write your SQL in the new file, and restart the app:

```sh
cd src-tauri
cargo sqlx migrate add <name>
```

## Built with

[Tauri](https://tauri.app), Rust, SQLite, React, TypeScript and Tailwind CSS.
