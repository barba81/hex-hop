import { addColor } from "@/features/block-list/actions/add-color";
import { setInputColor, useColorInputState } from "@/features/block-list/stores/block-list-ui-store";

const addNewColorToClipboard = (color: string) => addColor(color);

export const useAddColorToClipboard = () => {
    const { isColorValid, inputColor, colorMode, lastValidColor } = useColorInputState();

    return { isColorValid, inputColor, colorMode, lastValidColor, handleColorChange: setInputColor, addNewColorToClipboard };
};
