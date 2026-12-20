import { Button } from "@/components/ui/button";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, X } from "lucide-react";

const WindowsHeaderButton = () => {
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
