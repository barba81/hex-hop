# Deprecated features

Old features from the first version of Hex Hop (one small window for everything):

- `block-list` – the clipboard color list (parked, not reachable)
- `settings` – copy formulas and settings screens (parked, not reachable)
- `gradient-generator` – gradients (hidden in the MVP)

The Rust commands they call are parked too, in `src-tauri/_deprecated/`, so these features can't load or
save data as they are.

Old shared UI they use (the old icon set) lives in `src/components/_deprecated/`.

They are **kept on purpose** to reuse code from, not deleted. Rules:

- Don't build new work on top of them. New features go in `src/features/<name>/`.
- When you need something from here, move or copy it into the new feature (or `lib/`, `components/`, `stores/` if it is shared), and clean it up on the way.
- When nothing imports a deprecated feature any more, it can be deleted.
