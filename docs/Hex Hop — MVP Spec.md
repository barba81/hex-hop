# Hex Hop — MVP Spec

Nov 25, 2026 · @Filip

## Vision and positioning

**Hex Hop is the place your project's colors live: you create them once, and every app and AI agent copies them in the right format.**

Positioning: *PowerToys Color Picker++, built for modern web developers.* PowerToys picks a pixel and forgets it after 20 colors. Hex Hop keeps named palettes, knows which one is active, and hands colors to your code and your AI agent.

**The pivot from the old Color Vault idea:** Hex Hop is a color holder, not mainly a screen picker. The main job is turning "I want a calm blue-sky feel" into a saved palette that your project then uses everywhere. The eyedropper is one way in, not the point.

**Resolving a contradiction.** You said AI is a bonus, but your main workflow (describe a sky → get colors) is AI generation. The fix: in the MVP, Hex Hop does not call an AI itself. Your AI agent (Claude Code) generates the colors and saves them into Hex Hop through MCP. That makes the main workflow work on day one with no API keys, no AI costs, and no AI code in the app. Built-in AI generation inside the app can come later.

## Target user

**User #1 is a web developer who vibe codes with Claude Code.** Designers, shader and game devs come later.

- **Their pain:** every new page or component, the AI invents slightly different colors. Brand colors end up copy-pasted from Figma, a Slack message or an old CSS file, in the wrong format.
- **The job Hex Hop does:** one source of truth for the project's colors, which the AI reads before it writes any color.
- **What they already use:** PowerToys or the browser devtools picker, Tailwind, CSS variables, oklch().
-
- **What they care about:** speed (keyboard first), Tailwind and CSS output, and "the AI just uses my colors".

## Core workflows

Three ways in, one way out. Everything lands in the **active palette** unless the user picks another.

**A. Describe → colors (the main flow)**

1. In Claude Code the user types: "Make a calm blue-sky palette for this landing page."
2. The skill tells Claude to check Hex Hop first. There's no matching palette, so Claude generates 5–7 colors with names.
3. Claude calls `create_palette` through MCP. The new palette appears in Hex Hop and becomes active.
4. Claude writes the code with `get_palette(format: "tailwind")`, using those exact colors.
5. Next week, a new page: Claude calls `get_active_palette` and stays consistent.

**B. Paste anything → color**

1. The user pastes `#3B82F6`, `rgb(59 130 246)`, `oklch(0.62 0.19 260)` or `vec4(0.23, 0.51, 0.96, 1.0)` into the input field.
2. Hex Hop parses it, shows a preview, and auto-names it ("Dodger Blue").
3. Enter saves it to the active palette.

**C. Eyedropper (secondary)**

1. Global hotkey → a loupe follows the cursor → click to save to the active palette.

**Out: quick copy (keyboard only)**

1. Global hotkey opens a small popup at the cursor, like Win+V.
2. It shows the active palette first, numbered 1–9. Typing filters across all colors.
3. Pick a color by number, then a format by letter (H = hex, O = oklch, T = Tailwind…). The value is copied and the popup closes.
4. Target: under 2 seconds from hotkey to pasted value.

## MVP scope

**Ten features ship in v1. If a feature isn't in this table, it's not in the MVP.**

| # | Feature | Done when |
| --- | --- | --- |
| 1 | Vault: palettes → colors, one level only | Create, rename, reorder (drag and drop + arrow keys), delete palettes and colors |
| 2 | Active palette | One palette is marked active; new colors land there; AI and quick copy use it first |
| 3 | List view + search | Vertical list with a palette preview strip; search by name, hex or tag |
| 4 | Smart input parser | Parses hex (3/4/6/8), rgb(), hsl(), oklch(), oklab(), vec3/vec4, float RGB 0–1, CSS named colors |
| 5 | Channel editor with math | Edit RGB, HSL or OKLCH channels; fields accept `0.5/2`, `200*1.1` |
| 6 | Auto names | Closest name from a \~5k-name list using CIEDE2000; user can rename |
| 7 | Copy formats | 10 built-in presets + custom text templates with live preview (see Copy formats) |
| 8 | Quick copy popup | Global hotkey, keyboard only, active palette first, under 2 seconds end to end |
| 9 | Eyedropper | Global hotkey, loupe, click to save; 1×1 and 3×3 average |
| 10 | MCP server + skill | Works in Claude Code; read and write tools (see MCP section) |

**Cheap must-haves that ride along:** undo for every action (soft delete), a lock toggle per palette (locked = the AI can read it but not change it), and export of a palette to CSS variables, Tailwind or JSON.

## Out of scope

**Each item below is cut from v1 on purpose. Adding one back needs a one-line reason tied to the web-dev vibe coder.**

| Item | Why it's cut | When |
| --- | --- | --- |
| Gradients (layers, stops, easing, repeats) | Basically a separate app; the old doc itself says it isn't needed | v2 |
| Palette generator wheel (triadic, analogous…) | The AI agent already does this through MCP | v1.x, maybe never |
| Built-in AI generation inside the app | Needs API keys and costs money; Claude Code covers it in v1 | v1.x |
| Tile view ("short list") | A second layout to build and test; list view + search is enough | v1.x |
| Sorting (rainbow, shade, monochrome) | Nice, not needed to ship | v1.x |
| Nested palettes (palette in palette) | Forces flat view, nested filters and nested drag and drop | Dropped; use tags |
| Filters per palette (colors / palettes / gradients) | Only needed because of nesting and gradients | Dropped |
| Permanent lock ("can never unlock") | Users lock by mistake and lose control; replaced by the lock toggle | Dropped |
| Drag-and-drop formula builder | The text template engine comes first; drag and drop sits on top later | v1.x |
| Copy formats for gradients and whole palettes | Hard, and the palette export covers the main need | v2 |
| HDR and wide gamut (P3) | Rare for web devs today; the storage format leaves room for it | v2 |
| Cloud sync, accounts, teams | Local only for now | v2 |
| MCP clients other than Claude Code | Test Cursor and VS Code after launch; it's the same protocol | v1.x |

## Data model

**Every color is stored one way: four floats, RGBA, in sRGB, as 64-bit numbers. All formats are made from that only at copy time.**

Your "vec4 0–1" answer is right, with two fixes:

- **Say which space.** "vec4 0–1" can mean sRGB or linear. Store **sRGB-encoded** values, so `#3B82F6` goes in and comes out exactly, with no rounding drift. Linear values (for shaders) are computed on copy.
- **Don't clamp to 0–1.** Values outside 0–1 are rare now, but allowing them means Display P3 and HDR can come later without changing the database.

| Entity | Fields |
| --- | --- |
| Palette | id, name, order, locked (bool), isActive (bool), createdBy (user / ai), createdAt, updatedAt, deletedAt |
| Color | id, paletteId, rgba \[4 × f64\], name, nameSource (auto / user / ai), tags \[\], order, createdBy (user / ai), createdAt, updatedAt, deletedAt |
| CopyFormat | id, name, template, shortcutKey, icon, showOnCard (bool), order, builtIn (bool) |
| Settings | hotkeys, defaultFormatId, theme |
| History | id, action, before, after, at (for undo and for showing what the AI changed) |

**Storage:** one SQLite file in the app's data folder (WAL mode, so the app and the MCP server can both use it at once). Deleting only sets `deletedAt`, so undo is free. Export and import as JSON.

## Copy formats

**Ten built-in presets ship on day one, and every format, built-in or custom, is just a text template.** Example color: `#3B82F6`, named "Brand Blue".

| Key | Format | Output |
| --- | --- | --- |
| H | Hex | `#3B82F6` |
| A | Hex + alpha | `#3B82F6FF` |
| R | CSS rgb() | `rgb(59 130 246)` |
| S | CSS hsl() | `hsl(217 91% 60%)` |
| O | CSS oklch() | `oklch(0.623 0.188 259.8)` |
| L | CSS oklab() | `oklab(0.623 -0.033 -0.185)` |
| V | CSS variable | `--brand-blue: #3B82F6;` |
| T | Tailwind v4 theme | `--color-brand-blue: oklch(0.623 0.188 259.8);` |
| G | GLSL vec4 (sRGB) | `vec4(0.231, 0.510, 0.965, 1.0)` |
| J | JSON | `{"name":"Brand Blue","hex":"#3B82F6"}` |

**Template syntax (MVP).** Curly braces insert a channel; a colon adds formatting; a pipe changes text:

- Channels: `{r} {g} {b} {a}` (0–1 floats), `{r255}`, `{hex}`, `{hex8}`, `{h} {s} {l}`, `{ok_l} {ok_c} {ok_h}`, `{lin_r} {lin_g} {lin_b}` (linear, for shaders)
- Formatting: `{r:.3}` = 3 decimals, `{r255:int}` = rounded integer, `{hex:lower}`
- Text: `{name|kebab}` → `brand-blue`, `{name|camel}` → `brandBlue`
- Example custom format: `float4({lin_r:.3}, {lin_g:.3}, {lin_b:.3}, {a:.1})` → `float4(0.044, 0.223, 0.922, 1.0)`

Each format has a shortcut key (used in quick copy), an optional icon, and a "show on color card" toggle. The drag-and-drop builder from the old doc can be added later on top of this same syntax.

## MCP server and skill

**The AI can read everything and add new colors and palettes. It can change or delete only palettes that aren't locked, and every AI change can be undone.** Claude Code is the only client tested for launch.

| Tool | Type | What it does |
| --- | --- | --- |
| `list_palettes` | read | Names, color counts, which one is active, which are locked |
| `get_active_palette(format)` | read | The active palette in any copy format |
| `get_palette(name, format)` | read | One palette in any format (CSS variables, Tailwind, JSON…) |
| `get_color(name, format)` | read | One color, e.g. `get_color("Brand Blue", "oklch")` |
| `search_colors(query)` | read | Search by name, tag or nearest color ("something like #3B82F6") |
| `list_formats` | read | Built-in and custom formats, so the AI knows what it can ask for |
| `create_palette(name, colors[])` | write | New palette, marked `createdBy: ai`, optionally set as active |
| `add_colors(palette, colors[])` | write | Add colors to a palette that isn't locked |
| `update_color(id, changes)` | write | Rename or change a color in a palette that isn't locked |
| `set_active_palette(name)` | write | Switch the active palette for the current project |

**Rules for writes:**

- Locked palette → the call is refused with a clear message: "Palette is locked. Ask the user to unlock it."
- Every AI change goes into History, and the app shows a small "AI added 6 colors · Undo" toast.
- No delete tool in the MVP. The AI can't remove anything.

**The skill (`SKILL.md`)** tells Claude:

1. Before writing any color in code, call `get_active_palette`. Never invent a color if the palette has one that fits.
2. If the user describes a new look ("blue sky"), generate 5–7 named colors and save them with `create_palette`.
3. Use CSS variables or Tailwind tokens in code, not raw hex values scattered everywhere.
4. Use sRGB formats for CSS and linear formats for shaders.
5. If it's unclear which palette is meant, ask the user.

## Tech stack and platforms

**Tauri 2 (Rust core + web UI) for Windows, macOS and Linux from one codebase. The MCP server is a second mode of the same binary, `hexhop mcp`, sharing one Rust core and one SQLite file.**

- **Rust core:** color math (sRGB, linear, HSL, OKLab/OKLCH, CIEDE2000), the input parser, the template engine, and the database. Write it as a separate crate with unit tests; the app and MCP both use it.
- **UI:** Svelte or React + TypeScript inside Tauri.
- **MCP:** the official Rust MCP SDK over stdio. Claude Code starts `hexhop mcp` itself, so it works even when the app window is closed. The app watches the database and refreshes when the AI changes something.
- **Setup:** a "Connect to Claude Code" button that shows the one command to run, plus where the skill file goes.

**Eyedropper per platform ("use the native one" works on 2 of 3):**

| Platform | Eyedropper | Risk |
| --- | --- | --- |
| macOS | Native `NSColorSampler` | Low; needs a Swift/Objective-C bridge |
| Linux | `xdg-desktop-portal` PickColor | Medium; depends on the desktop (GNOME and KDE fine, others vary) |
| Windows | None built in: custom screen capture + loupe overlay | Highest effort; also global hotkeys and multiple monitors with different DPI |

**Build order across platforms:** develop on your main OS, but run CI builds for all three from week one, so platform bugs show up early, not at launch.

## Milestones

**MCP comes before the eyedropper, because it carries the main flow.** If the blue-sky demo doesn't feel magical by week 8, rethink the product before building the rest.

&#91;embedded content: MVP roadmap · 5 milestones, 1 gate\]

Each milestone ends with something you can show; the week 8 demo video is also your first marketing asset.

## Open decisions

**Six questions are still open. Each one changes what gets built, so answer them before week 3.**

- [ ] **Free vs Pro.** Proposal: free = vault, quick copy, eyedropper, built-in formats, 3 palettes. Pro (€15–20 one-time or €3/month) = unlimited palettes, MCP + skill, custom formats. Is MCP the paid hook, or should it be free to drive installs?
- [ ] **One vault or one per project?** Today: one global vault plus an active palette. Alternative: a `hexhop.json` file in each repo that points to its palette, so switching projects switches colors automatically. (Recommended for v1.x.)
- [ ] **Quick copy contents.** Proposal: active palette first, then the 10 most recent colors, typing searches everything. Confirm after trying it for a week.
- [ ] **Tailwind version.** v4 only (`@theme` with oklch), or v3 `tailwind.config.js` too?
- [ ] **Name.** "Hex Hop" fits the "hop between apps" idea. Check that the domain and the Microsoft Store, Mac App Store and npm names are free.
- [ ] **Should AI-created palettes need approval?** Current plan: they're saved right away with an undo toast. Alternative: an "AI inbox" the user accepts from. Slower, but safer.
