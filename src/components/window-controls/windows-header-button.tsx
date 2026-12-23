import { Button } from "@/components/ui/button";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";

type WindowsHeaderButtonProps = {
  /** Picks the maximize or restore icon and label. */
  isMaximized: boolean;
  maximizeLabel?: string;
  restoreLabel?: string;
};

/** Minimize, maximize/restore and close buttons in the Windows style, for a frameless Tauri window. */
const WindowsHeaderButton = ({
  isMaximized,
  maximizeLabel = "Maximize",
  restoreLabel = "Restore",
}: WindowsHeaderButtonProps) => {
  return (
    <div>
      <Button
        variant="ghost"
        size="icon-lg"
        onClick={() => {
          void getCurrentWindow().minimize();
        }}
      >
        <span className="sr-only">Minimize app</span>
        <Minus />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        onClick={() => {
          void getCurrentWindow().toggleMaximize();
        }}
      >
        <span className="sr-only">{isMaximized ? restoreLabel : maximizeLabel}</span>
        {isMaximized ? <Copy className="size-3.5 -scale-x-100" /> : <Square className="size-3.5" />}
      </Button>
      <Button
        size="icon-lg"
        variant="ghost"

        onClick={() => {
          void getCurrentWindow().close();
        }}
      >
        <span className="sr-only">Close app</span>
        <X />
      </Button>
    </div>
  );
};

export default WindowsHeaderButton;
