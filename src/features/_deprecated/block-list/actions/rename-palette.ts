import { paletteApi } from "@/features/_deprecated/block-list/api/palette-api";
import {
  pushBlockListStep,
  runBlockListAction,
} from "@/features/_deprecated/block-list/stores/block-list-history";
import { updateBlock, useBlocksStore } from "@/stores/blocks-store";
import type { PaletteEntity } from "@/types/block";

const label = "rename the palette";

const findPalette = (paletteId: string) =>
  Object.values(useBlocksStore.getState().blocksById).find(
    (block): block is PaletteEntity => block.kind === "palette" && block.id === paletteId,
  );

const writeName = async (paletteId: string, name: string) => {
  const palette = findPalette(paletteId);
  if (!palette) return;
  const saved = await paletteApi.renamePalette(palette.id, palette.blockId, name);
  updateBlock(palette.blockId, { name: saved.name });
};

/** Renames a palette. An empty or unchanged name does nothing. */
export const renamePalette = (paletteId: string, name: string) =>
  runBlockListAction(label, async () => {
    const palette = findPalette(paletteId);
    const newName = name.trim();
    if (!palette || newName === "" || newName === palette.name) return;

    const oldName = palette.name;
    await writeName(paletteId, newName);

    pushBlockListStep({
      label,
      undo: () => writeName(paletteId, oldName),
      redo: () => writeName(paletteId, newName),
    });
  });
