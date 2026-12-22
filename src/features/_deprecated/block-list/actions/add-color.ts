import { nanoid } from "nanoid";
import { rootBlockId } from "@/config/constants";
import { pushAddStep } from "@/features/_deprecated/block-list/actions/push-add-step";
import { colorApi } from "@/features/_deprecated/block-list/api/color-api";
import { runBlockListAction } from "@/features/_deprecated/block-list/stores/block-list-history";
import { setInputColor } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import {
  colorStringToColor,
  getColorMode,
} from "@/features/_deprecated/block-list/utils/color-format-changer";
import { getSmartColorName, toRgb } from "@/features/_deprecated/block-list/utils/create-color-name";
import { insertBlock } from "@/stores/blocks-store";

const label = "add the color";

/** Adds a color from any CSS color string to the top of `parentKey`'s list (default: the top level list). */
export const addColor = (input: string, parentKey: string = rootBlockId) => {
  // An invalid color never reaches the queue; the input just shows it as invalid.
  if (!getColorMode(input)) {
    setInputColor(input);
    return Promise.resolve();
  }

  return runBlockListAction(label, async () => {
    const color = colorStringToColor(input);
    const name = await getSmartColorName(color);
    const { mode: _mode, ...rgb } = toRgb(color);
    const parentPaletteId = parentKey === rootBlockId ? null : parentKey;

    const entity = await colorApi.addColor({ ...rgb, id: nanoid(), name }, parentPaletteId);

    insertBlock(entity, parentKey, 0);
    setInputColor(input);
    pushAddStep(label, entity.blockId);
  });
};
