# Folder structure (Bulletproof React)

## Summary

`src/` is organized the Bulletproof way: `app/` for the shell and routes, one folder per screen under `features/`, and shared code in plain top level folders. Code only flows one way, shared to features to app, and an ESLint rule turns a wrong import into an error.

## Decision

**Chosen option**: Option 2: Bulletproof by screen, shared domain in `src/types` and `src/lib/color`, enforced by ESLint.

Options considered:
- **Option 1: Fix in place.** Keep the current folders and just remove the cross feature imports. Least churn, but `shared/` keeps mixing UI, stores and domain logic, and nothing stops it drifting again.
- **Option 2: Bulletproof by screen (chosen).** Matches the router one to one, and every screen owns its components, hooks and store. It costs moving nearly every file.
- **Option 3: Entities layer (Feature Sliced Design style).** A `src/entities/` layer per color, palette and gradient. A good fit for a shared domain, but it's a different method than the one you asked for, and it adds a layer that a small app doesn't need yet.

Why option 2: the mess comes from features importing each other (`block-list` and `gradient-generator` import each other in a loop, and `settings-page` imports `block-list` in four places). Moving the shared color domain into `src/types` and `src/lib/color` removes that loop at the root. The lint rule keeps it removed, which matters because nothing else (no tests, no review process) would catch it.

## Target tree

```
src/
├── app/                     # shell: main.tsx, App.tsx, router.tsx, globals.css
│   ├── hooks/               # use-init-action.ts (startup, orchestrates stores)
│   └── routes/              # thin route components, one per path
├── api/                     # invoke wrappers, one file per backend domain
│   ├── blocks-api.ts  colors-api.ts  palettes-api.ts  gradients-api.ts  color-formulas-api.ts
├── assets/
├── components/
│   ├── ui/                  # shadcn primitives (generated)
│   ├── icons/               # custom-icon, gradient-icon, icon-mapper
│   ├── theme/               # theme-provider, theme-toggle
│   └── layouts/app-header/  # app-header-bar, drop-down-header, mac and windows header buttons
├── config/constants.ts      # rootBlockId, defaultInputColor, maxHistory
├── hooks/                   # shared hooks (only when used by 2+ features)
├── lib/
│   ├── color/               # color-format-changer, create-color-name, gradient-to-css-string, copy formula formatting
│   └── history/command-store.ts
├── stores/                  # blocks-store, settings-store, app-status-store (child 0002)
├── types/                   # block entities, gradient enums and types, ColorCopyFormula, request types
├── utils/                   # pure helpers with no domain meaning
└── features/
    ├── clipboard/           # was block-list (index route)
    │   ├── actions/  components/  hooks/  stores/  utils/
    ├── gradient-editor/     # was gradient-generator (/gradient)
    ├── palette-generator/   # /palette (stub today)
    ├── import-export/       # /import-export (stub today)
    └── settings/            # was settings-page plus app/routes/settings-page/* (/settings/*)
```

A feature only gets the subfolders it actually uses. Feature subfolders: `actions` (undoable commands, see child 0002), `components`, `hooks`, `stores`, `types`, `utils`.

## Path mapping (old to new)

| Old | New |
|---|---|
| `shared/ui/*` | `components/ui/*` |
| `shared/components/icons/*`, `shared/components/icon-mapper.tsx` | `components/icons/*` |
| `shared/components/drag-and-drop/*` | `features/clipboard/components/drag-and-drop/*` (only the clipboard uses it; promote when a second feature does) |
| `shared/theme/theme-provider.tsx`, `theme-toggle.tsx` | `components/theme/*` |
| `shared/theme/app-status-store.ts` | `stores/app-status-store.ts` |
| `shared/store/app-store.ts` | deleted, replaced by `stores/*` and feature stores |
| `shared/history/history-slice.ts` | `lib/history/command-store.ts` |
| `shared/history/history.ts` (all commented out) | deleted |
| `shared/i18n/index.ts` (empty) | deleted |
| `shared/api/*` | `api/*` |
| `shared/data/const-data.ts` | `config/constants.ts` |
| `shared/types/entity.ts`, `features/block-list/types/entity.ts`, `features/gradient-generator/types/*` | `types/*` |
| `features/block-list/utils/*`, `features/gradient-generator/utils/gradient-to-css-string.ts` | `lib/color/*` |
| `features/block-list/color-copy-list/color-copy-list.ts` | type to `types/`, formatting logic to `lib/color/` |
| `features/block-list/service/darg-and-drop.ts` | `features/clipboard/utils/drag-and-drop.ts` (typo fixed) |
| `features/block-list/create-color/hooks/useAddColorToClipboard.ts` | `features/clipboard/hooks/use-add-color-to-clipboard.ts` |
| `features/block-list/**` (rest) | `features/clipboard/components/**` |
| `features/gradient-generator/ui/*` | `features/gradient-editor/components/*` |
| `features/settings-page/**`, `app/routes/settings-page/*` | `features/settings/**` |
| `app/components/app-header/*` | `components/layouts/app-header/*` |
| `app/routes/palette-generator-page.tsx`, `import-export-page.tsx` content | `features/<name>/components/`; route file stays a thin wrapper |

## Import rules

- Direction is shared → features → app. Shared folders: `api`, `components`, `config`, `hooks`, `lib`, `stores`, `types`, `utils`.
- A feature never imports another feature. If two features need something, move it to a shared folder.
- Move code to shared only when 2 or more features use it.
- No barrel files. Import the file directly (`@/features/clipboard/components/block-list`).
- Keep the existing project rules: kebab-case file names, `@/` alias only, `import type` for types.

## Enforcement

Use `eslint-plugin-import-x` (the flat config friendly fork of `eslint-plugin-import`) with its `no-restricted-paths` rule. It needs `eslint-import-resolver-typescript` so it can resolve the `@/` alias. Runner up: `eslint-plugin-boundaries`, which is more expressive but has more to configure. This is from my own knowledge, so check that both packages support ESLint 10 before you install them.

Zones (in `eslint.config.js`, `files: ['src/**/*.{ts,tsx}']`):

```js
'import-x/no-restricted-paths': ['warn', { zones: [
  // features never import each other
  { target: './src/features/clipboard', from: './src/features', except: ['./clipboard'] },
  { target: './src/features/gradient-editor', from: './src/features', except: ['./gradient-editor'] },
  { target: './src/features/palette-generator', from: './src/features', except: ['./palette-generator'] },
  { target: './src/features/import-export', from: './src/features', except: ['./import-export'] },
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

Update `components.json` aliases: `"ui": "@/components/ui"`, `"utils": "@/lib/utils"`, `"lib": "@/lib"`, `"hooks": "@/hooks"`. Keep `"components": "@/components"`. If `cn` lives somewhere other than `src/lib/utils.ts`, move it there so the generated components resolve it.
