import AddColorButton from "@/features/_deprecated/block-list/components/create-color/add-color-button";
import AiColorButton from "@/features/_deprecated/block-list/components/create-color/ai-color-button";
import ColorInput from "@/features/_deprecated/block-list/components/create-color/color-text-input";
import EyeDropButton from "@/features/_deprecated/block-list/components/create-color/eye-drop-button";
import ColorBoxPicker from "@/features/_deprecated/block-list/components/create-color/preview-color-box";

const FooterColorPicker = () => {
  return (
    <div className="flex  items-center justify-between p-1 gap-1 bg-background dark:background">
      <EyeDropButton />
      <ColorBoxPicker />
      <ColorInput />
      <AddColorButton/>
      <AiColorButton/>
    </div>
  );
};

export default FooterColorPicker;
