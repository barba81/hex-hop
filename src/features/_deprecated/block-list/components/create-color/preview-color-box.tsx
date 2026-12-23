import { HexAlphaColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatHex8 } from "culori";
import { useAddColorToClipboard } from "@/features/_deprecated/block-list/hooks/use-add-color-to-clipboard";

const ColorBoxPicker = () => {
  const { lastValidColor, handleColorChange } = useAddColorToClipboard();
  const currentColor = formatHex8(lastValidColor);

  const handleOnChange = (color: string) => {
    handleColorChange(color);
  };

  return (
    <Popover>
      <PopoverTrigger>
        <div className="bg-checkerboard h-8 w-8 overflow-hidden rounded-md">
          <div
            className="h-full w-full transition-opacity"
            style={{
              backgroundColor: currentColor,
            }}
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3">
        <HexAlphaColorPicker color={currentColor} onChange={handleOnChange} />
      </PopoverContent>
    </Popover>
  );
};

export default ColorBoxPicker;
