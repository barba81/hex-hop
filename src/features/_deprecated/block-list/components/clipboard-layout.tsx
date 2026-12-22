import { ActionButton } from "@/features/_deprecated/block-list/components/action-button";
import ColorList from "@/features/_deprecated/block-list/components/block-list";
import AddColorButton from "@/features/_deprecated/block-list/components/create-color/add-color-button";
import AiColorButton from "@/features/_deprecated/block-list/components/create-color/ai-color-button";
import ColorInput from "@/features/_deprecated/block-list/components/create-color/color-text-input";
import EyeDropButton from "@/features/_deprecated/block-list/components/create-color/eye-drop-button";
import ColorBoxPicker from "@/features/_deprecated/block-list/components/create-color/preview-color-box";
import { RedoUndo } from "@/features/_deprecated/block-list/components/redo-undo";
import { SearchBar } from "@/features/_deprecated/block-list/components/clipboard-header";
import LoadErrorPage from "@/features/_deprecated/block-list/components/load-error-page";
import { useBlocksLoadStatus } from "@/stores/blocks-store";

type ClipboardLayoutProps = {
  onRetry: () => void;
};

const ClipboardLayout = ({ onRetry }: ClipboardLayoutProps) => {
  const loadStatus = useBlocksLoadStatus();

  // No header or create controls until the blocks loaded, so nothing writes over a missing list.
  if (loadStatus === "error") return <LoadErrorPage onRetry={onRetry} />;
  if (loadStatus === "loading") return <div className="h-full" aria-busy="true" />;

  return (
    // TEST of the app-blur: variant: fades and desaturates the view while the window is out of focus.
    <div className="h-full flex flex-col  overflow-auto transition-[opacity,filter] duration-200 app-blur:opacity-50 app-blur:grayscale">
      <div className="w-full  flex gap-2  items-center justify-between bg-background p-1  ">
        <RedoUndo/>
        <SearchBar />
        <ActionButton />
      </div>
      <ColorList />
      <div className="flex  items-center justify-between p-1 gap-1 bg-background dark:background">
        <EyeDropButton />
        <ColorBoxPicker />
        <ColorInput />
        <AddColorButton />
        <AiColorButton />
      </div>
    </div>
  );
};

export default ClipboardLayout;
