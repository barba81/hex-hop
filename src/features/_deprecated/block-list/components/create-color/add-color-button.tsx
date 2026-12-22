import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddColorToClipboard } from "@/features/_deprecated/block-list/hooks/use-add-color-to-clipboard";

const AddColorButton = () => {
  const { isColorValid, inputColor, addNewColorToClipboard } = useAddColorToClipboard();

  const handleOnClick = () => {
    void addNewColorToClipboard(inputColor);
  };

  return (
    <Button
      size="icon-sm"
      disabled={!isColorValid}
      variant={isColorValid ? "default" : "outline"}

      onClick={() => handleOnClick()}
    >
      <Check strokeWidth={3.5} size={16} />
    </Button>
  );
};

export default AddColorButton;
