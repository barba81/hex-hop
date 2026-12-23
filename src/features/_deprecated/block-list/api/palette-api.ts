import { invoke } from "@tauri-apps/api/core";
import type { BlockOrder } from "@/features/_deprecated/block-list/api/block-api";
import type { PaletteEntity, PaletteEntitySummary } from "@/types/block";

export type PaletteCreate = {
  /** Generated on the client with nanoid, like color ids. */
  id: string;
  name: string;
  /** Blocks to move into the new palette, in the same transaction. */
  blockIds: number[];
  /** Orders to apply in the same transaction. */
  orders?: BlockOrder[];
};

export const paletteApi = {
  /** Creates the palette at the top of `parentPaletteId`'s list (`null` is the top level list). */
  createPalette: (palette: PaletteCreate, parentPaletteId: string | null = null) =>
    invoke<PaletteEntity>("create_palette", { palette: { orders: [], ...palette }, parentPaletteId }),

  /** Saves the palette's name only. */
  renamePalette: (id: string, blockId: number, name: string) =>
    invoke<PaletteEntitySummary>("update_palette_summary", { paletteUpdate: { id, blockId, name } }),
};
