# Folder structure (Bulletproof React)

## Summary

`src/` is organized the Bulletproof way: `app/` for the shell and routes, one folder per screen under `features/`, and shared code in plain top level folders. Code only flows one way, shared to features to app, and an ESLint rule turns a wrong import into an error. Most of the moves are already done; this file lists the layout as the code has it and the few moves left.

## Decision

**Chosen option**: Option 2: Bulletproof by screen, with the folder names the code already uses, enforced by ESLint.

Options considered:
- **Option 1: Fix in place.** Keep the folders and just remove the cross feature imports. Least churn, but nothing stops it drifting again.
- **Option 2: Bulletproof by screen (chosen).** Matches the router one to one, and every screen owns its components, hooks, stores and actions.
- **Option 3: Entities layer (Feature Sliced Design style).** A `src/entities/` layer per color, palette and gradient. A good fit for a shared domain, but it adds a layer that a small app doesn't need yet.

Why option 2: the mess came from features importing each other. Moving shared domain code into `src/types`, `src/config` and `src/utils` removes that at the root, and the lint rule keeps it removed, which matters because nothing else (no tests, no review process) would catch it.

**Update 2026-11-29**: the first version of this spec planned new names (`features/clipboard`, `features/gradient-editor`, `components/layouts`, a single `src/api/` for every `invoke`). The code moved to `features/block-list`, `features/gradient-generator`, `app/layouts` and feature `api/` folders instead, and `AGENTS.md` describes that layout. The engineer chose to keep the code's names, so the tree below follows the code.

## Target tree

```
src/
├── app/                     # shell: main.tsx, app.tsx, router.tsx, globals.css
│   ├── hooks/               # use-init-action.ts (startup, loads several stores)
│   ├── layouts/app-header/  # app-header-bar, drop-down-header, mac and windows header buttons
│   └── routes/              # thin route pages, one per path
├── api/startup-api.ts       # invoke wrappers the app layer uses at startup (load_state, formulas, settings)
├── assets/
├── components/
│   ├── ui/                  # shadcn primitives (generated)
│   ├── drag-and-drop/       # drag dots, drop line, outline block, distance detector
│   ├── icons/               # custom-icon, gradient-icon, icon-mapper
│   └── theme/               # theme-provider, theme-toggle
├── config/                  # constants.ts, color-copy-formulas.ts
├── hooks/use-undo-redo-shortcuts.ts
├── lib/                     # i18n.ts, serial-queue.ts
├── stores/                  # blocks-store, settings-store, app-status-store (child 0002)
│   └── history/command-store.ts
├── types/                   # block, color, gradient, gradient-enum, drag-and-drop
├── utils/                   # pure helpers used by 2+ features
└── features/
    ├── block-list/          # index route (the clipboard screen)
    │   ├── actions/  api/  components/  hooks/  stores/  utils/
    ├── gradient-generator/  # /gradient (hidden in the MVP)
    └── settings/            # /settings/*
        ├── actions/  api/  components/  stores/
```

A feature only gets the subfolders it actually uses. Feature subfolders: `actions` (undoable actions, see child 0002), `api`, `components`, `hooks`, `stores`, `types`, `utils`. The palette generator and import and export pages stay as stub route pages until they get real content.

## Remaining moves

| Now | Then |
|---|---|
| `stores/app-store.ts` | deleted, replaced by `stores/*` and feature stores |
| `stores/history/history-slice.ts` | `stores/history/command-store.ts` |
| `stores/history/history.ts` (all commented out) | deleted |
| `features/block-list/stores/color-block-slice.ts` | split into `stores/blocks-store.ts`, `features/block-list/stores/block-list-ui-store.ts` and `features/block-list/actions/*` |
| `features/settings/stores/settings-slice.ts` | `stores/settings-store.ts` |
| `features/settings/stores/color-settings-actions.ts` | `features/settings/actions/*` |
| direct `invoke` calls in `app/hooks/use-init-action.ts` | `api/startup-api.ts` |
| direct `invoke` calls in `features/block-list/utils/drag-and-drop.ts` | `features/block-list/api/*` |
| `components/drag-and-drop/*` reading `useAppStore` | take `sourceDnd` as a prop from the block list components; a shared component must not import a feature store |

## Import rules

- Direction is shared → features → app. Shared folders: `api`, `components`, `config`, `hooks`, `lib`, `stores`, `types`, `utils`.
- A feature never imports another feature. If two features need something, move it to a shared folder.
- Move code to shared only when 2 or more features use it.
- No barrel files. Import the file directly (`@/features/block-list/components/block-list`).
- Keep the existing project rules: kebab-case file names, `@/` alias only, `import type` for types.

## Enforcement

Use `eslint-plugin-import-x` (the flat config friendly fork of `eslint-plugin-import`) with its `no-restricted-paths` rule. It needs `eslint-import-resolver-typescript` so it can resolve the `@/` alias. Runner up: `eslint-plugin-boundaries`, which is more expressive but has more to configure. This is from my own knowledge, so check that both packages support the ESLint version in `package.json` before you install them.

Zones (in `eslint.config.js`, `files: ['src/**/*.{ts,tsx}']`):

```js
'import-x/no-restricted-paths': ['warn', { zones: [
  // features never import each other
  { target: './src/features/block-list', from: './src/features', except: ['./block-list'] },
  { target: './src/features/gradient-generator', from: './src/features', except: ['./gradient-generator'] },
  { target: './src/features/settings', from: './src/features', except: ['./settings'] },
  // features never import the app layer
  { target: './src/features', from: './src/app' },
  // shared code never imports features or app
  { target: ['./src/api', './src/components', './src/config', './src/hooks', './src/lib',
             './src/stores', './src/types', './src/utils'],
    from: ['./src/features', './src/app'] },
]}],
```

It starts at `warn` and switches to `error` in the last build step. Adding a new feature means adding one zone line.

## shadcn

`components.json` aliases: `"ui": "@/components/ui"`, `"lib": "@/lib"`, `"hooks": "@/hooks"`, `"components": "@/components"`. Generated components already resolve `cn`; keep whatever import they use today working.
