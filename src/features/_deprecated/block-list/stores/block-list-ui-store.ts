import type { Color } from "culori";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { defaultInputColor } from "@/config/constants";
import { getColorMode } from "@/features/_deprecated/block-list/utils/color-format-changer";
import type { DraggableData } from "@/types/drag-and-drop";

/** Screen state for the block list. Not saved, not undoable. */
type BlockListUiState = {
  inputColor: string;
  lastValidColor: string;
  isColorValid: boolean;
  colorMode: Color["mode"];
  editedBlockId: number | null;
  /** Keyed by palette `id`. */
  openPalettes: Record<string, true>;
  /** The block being dragged, or `null`. */
  sourceDnd: DraggableData | null;
};

const useBlockListUiStore = create<BlockListUiState>()(() => ({
  inputColor: defaultInputColor,
  lastValidColor: defaultInputColor,
  isColorValid: true,
  colorMode: "rgb",
  editedBlockId: null,
  openPalettes: {},
  sourceDnd: null,
}));

/* ------------------------------ setters ------------------------------ */

/** Sets the color input text. A valid color also becomes the preview color. */
export const setInputColor = (inputColor: string) => {
  const colorMode = getColorMode(inputColor);
  useBlockListUiStore.setState(
    colorMode
      ? { inputColor, isColorValid: true, colorMode, lastValidColor: inputColor }
      : { inputColor, isColorValid: false },
  );
};

export const setEditBlock = (editedBlockId: number | null) => useBlockListUiStore.setState({ editedBlockId });

export const togglePalette = (paletteId: string) =>
  useBlockListUiStore.setState(({ openPalettes }) => {
    const { [paletteId]: wasOpen, ...rest } = openPalettes;
    return { openPalettes: wasOpen ? rest : { ...openPalettes, [paletteId]: true } };
  });

export const setSourceDnd = (sourceDnd: DraggableData | null) => useBlockListUiStore.setState({ sourceDnd });

/** For actions that need the current value outside React. */
export const getEditedBlockId = () => useBlockListUiStore.getState().editedBlockId;

/* ------------------------------ selector hooks ------------------------------ */

export const useColorInputState = () =>
  useBlockListUiStore(
    useShallow(({ inputColor, lastValidColor, isColorValid, colorMode }) => ({
      inputColor,
      lastValidColor,
      isColorValid,
      colorMode,
    })),
  );

export const useEditedBlockId = () => useBlockListUiStore((state) => state.editedBlockId);

export const useIsEditing = (blockId: number) => useBlockListUiStore((state) => state.editedBlockId === blockId);

export const useIsPaletteOpen = (paletteId: string) =>
  useBlockListUiStore((state) => paletteId in state.openPalettes);

export const useSourceDnd = () => useBlockListUiStore((state) => state.sourceDnd);
