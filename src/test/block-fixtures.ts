import type { PaletteEntity } from "@/types/block";
import type { ColorEntity } from "@/types/color";

/** A color block. `parentPaletteId` is left out for a top level color, the way `load_state` sends it. */
export const color = (blockId: number, parentPaletteId?: string): ColorEntity => ({
  kind: "color",
  id: `color-${blockId}`,
  blockId,
  blockOrder: 0,
  r: 0.5,
  g: 0.25,
  b: 1,
  name: `Color ${blockId}`,
  ...(parentPaletteId ? { parentPaletteId } : {}),
});

/** A palette block as `load_state` sends it, with its children nested. */
export const palette = (blockId: number, id: string, children: ColorEntity[] = []): PaletteEntity => ({
  kind: "palette",
  id,
  blockId,
  blockOrder: 0,
  name: `Palette ${id}`,
  blocks: children,
});
