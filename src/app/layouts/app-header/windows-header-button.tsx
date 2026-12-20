import { Button } from "@/components/ui/button";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";
import { useViewMode } from "@/stores/app-status-store";

const WindowsHeaderButton = () => {
  const viewMode = useViewMode();

  return (
    <div>
      <Button
        variant='ghost'
        size='icon-lg'
        onClick={() => {
          getCurrentWindow().minimize();
        }}
      >
        <span className="sr-only">Minimize app</span>
        <Minus />
      </Button>
      <Button
        variant='ghost'
        size='icon-lg'
        onClick={() => {
          getCurrentWindow().toggleMaximize();
        }}
      >
        <span className="sr-only">{viewMode === "big" ? "Switch to quick view" : "Switch to big view"}</span>
        {viewMode === "big" ? <Copy className="size-3.5 -scale-x-100" /> : <Square className="size-3.5" />}
      </Button>
      <Button
        size='icon-lg'
        variant='ghost'

        onClick={() => {
          getCurrentWindow().close();
        }}
      >
        <span className="sr-only">Close app</span>
        <X />
      </Button>
    </div>
  );
};

export default WindowsHeaderButton;
