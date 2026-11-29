import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddColorToClipboard } from "@/features/block-list/hooks/use-add-color-to-clipboard";

const AddColorButton = () => {
  const {isColorValid, inputColor, addNewColorToClipboard} = useAddColorToClipboard();

  const handleOnClick = () => {
    addNewColorToClipboard(inputColor, null);
  }

  return (
    <Button size='icon-sm'
      disabled={!isColorValid}
      variant={isColorValid ? "default" : "outline"}
      className={`
            ${isColorValid && "bg-green-400  dark:bg-green-900  hover:bg-green-400/50"} 
          `}
      onClick={() => handleOnClick()}
    >
      <Check strokeWidth={3.5} size={16} />
    </Button>
  );
};

export default AddColorButton;
