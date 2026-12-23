import { platform as getPlatform } from "@tauri-apps/plugin-os";
import { cn } from "cn";
import AppRouter from "@/app/router";
import ViewSizeButton from "@/app/view-size-button";

const platform = getPlatform();

function HexHopApp() {
  return (
    <div
      className={cn(
        "flex h-screen w-screen flex-col overflow-hidden bg-stone-50/80 dark:bg-stone-800/80",
        platform === "macos" && "rounded-2xl",
      )}
    >
      {/* Top bar: drag area for the frameless window, with the quick/big switch. */}
      {/* will remove  */}
      <div data-tauri-drag-region className="flex shrink-0 items-center justify-end px-1 py-0.5">
        <ViewSizeButton />
      </div>
      <AppRouter />
    </div>
  );
}

export default HexHopApp;
