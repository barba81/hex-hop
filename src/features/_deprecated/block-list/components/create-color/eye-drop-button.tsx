import { Pipette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddColorToClipboard } from "@/features/_deprecated/block-list/hooks/use-add-color-to-clipboard";

declare global {
  interface Window {
    EyeDropper?: new () => {
      open: () => Promise<{ sRGBHex: string }>;
    };
  }
}

const EyeDropButton = () => {
  const { addNewColorToClipboard } = useAddColorToClipboard();

  const handleOnClick = async () => {
    if (!window.EyeDropper) {
      return;
    }
    const eyeDropper = new window.EyeDropper();
    try {
      const result = await eyeDropper.open();
      await addNewColorToClipboard(result.sRGBHex);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Button size="icon-sm" variant="outline" onClick={() => void handleOnClick()}>
      <Pipette />
    </Button>
  );
};

export default EyeDropButton;
