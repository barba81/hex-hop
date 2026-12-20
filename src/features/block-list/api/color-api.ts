import { invoke } from "@tauri-apps/api/core";
import type { ColorEntity, ColorRequest } from "@/types/color";

/** The fields `update_color` saves. It changes only the color row, never the block's position. */
export type ColorUpdate = {
  id: string;
  blockId: number;
  r: number;
  g: number;
  b: number;
  alpha?: number;
  name: string;
};

export const colorApi = {
  /** Creates the color at the top of `parentPaletteId`'s list (`null` is the top level list). */
  addColor: (color: Omit<ColorRequest, "parentPaletteId">, parentPaletteId: string | null) =>
    invoke<ColorEntity>("create_color", { color, parentPaletteId }),

  updateColor: (color: ColorUpdate) => invoke<ColorEntity>("update_color", { color }),
};
