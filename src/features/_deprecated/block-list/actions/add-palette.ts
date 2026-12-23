import { nanoid } from "nanoid";
import { rootBlockId } from "@/config/constants";
import { pushAddStep } from "@/features/_deprecated/block-list/actions/push-add-step";
import { paletteApi } from "@/features/_deprecated/block-list/api/palette-api";
import { runBlockListAction } from "@/features/_deprecated/block-list/stores/block-list-history";
import { insertBlock } from "@/stores/blocks-store";

const label = "add the palette";

const newPaletteName = "New palette";

/** Adds an empty palette to the top of the top level list. */
export const addPalette = () =>
  runBlockListAction(label, async () => {
    const palette = await paletteApi.createPalette({ id: nanoid(), name: newPaletteName, blockIds: [] });

    insertBlock(palette, rootBlockId, 0);
    pushAddStep(label, palette.blockId);
  });
