import { Button } from "@base-ui/react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { cn } from "cn";
import { Maximize2, Minus, X } from "lucide-react";

const disabledBackground = "bg-[#e6e6e6] dark:bg-[#3d3d3d]";
// Same gray look while the window is out of focus, done in CSS through the app-blur: variant.
const blurredBackground = "app-blur:bg-[#e6e6e6] dark:app-blur:bg-[#3d3d3d] app-blur:border-border";
const commonButtonStyles = "cursor-pointer w-3.5 h-3.5 border-[0.5px] rounded-full flex items-center justify-center";
// `!` so app-blur wins over group-hover:flex: no icons on hover while the window is out of focus.
const iconStyles = "items-center justify-center app-blur:hidden!";

/** Close, minimize and maximize buttons in the macOS style, for a frameless Tauri window. */
interface MacHeaderButtonProps {
  disabledButtons?: ("close" | "minimize" | "maximize")[];
}

const MacHeaderButton = ({ disabledButtons = [] }: MacHeaderButtonProps) => {
  const appWindow = getCurrentWindow();

  const isCloseDisabled = disabledButtons.includes("close");
  const isMinimizeDisabled = disabledButtons.includes("minimize");
  const isMaximizeDisabled = disabledButtons.includes("maximize");

  return (
    <div className="flex gap-2 px-2 items-center group">
      <Button
        onClick={() => appWindow.close()}
        disabled={isCloseDisabled}
        className={cn(
          commonButtonStyles,
          !isCloseDisabled ? cn("bg-[#ff5f57] border-[#e0443e]", blurredBackground) : disabledBackground,
        )}
      >
        <span className={cn(iconStyles, "text-[#4c0000]", isCloseDisabled ? "hidden" : "hidden group-hover:flex")}>
          <X size={8} strokeWidth={4} />
        </span>
      </Button>

      <Button
        onClick={() => appWindow.minimize()}
        disabled={isMinimizeDisabled}
        className={cn(
          commonButtonStyles,
          !isMinimizeDisabled ? cn("bg-[#febc2e] border-[#d8a124]", blurredBackground) : disabledBackground,
        )}
      >
        <span className={cn(iconStyles, "text-[#5c3c00]", isMinimizeDisabled ? "hidden" : "hidden group-hover:flex")}>
          <Minus size={8} strokeWidth={4} />
        </span>
      </Button>

      <Button
        onClick={() => appWindow.toggleMaximize()}
        disabled={isMaximizeDisabled}
        className={cn(
          commonButtonStyles,
          !isMaximizeDisabled ? cn("bg-[#28c840] border-[#1aab29]", blurredBackground) : disabledBackground,
        )}
      >
        <span className={cn(iconStyles, "text-[#006000]", isMaximizeDisabled ? "hidden" : "hidden group-hover:flex")}>
          <Maximize2 size={7} strokeWidth={4} />
        </span>
      </Button>
    </div>
  );
};

export default MacHeaderButton;
