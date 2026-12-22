import "@/app/globals.css";
import { platform as getPlatform } from "@tauri-apps/plugin-os";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "cn";
import HeaderBar from "@/app/header-bar";
import BigView from "@/app/big-view/big-view";
import { useViewMode } from "@/stores/app-status-store";
import QuickView from "@/app/quick-view";

const platform = getPlatform();

function HexHopApp() {
  const viewMode = useViewMode();

  return (
    <TooltipProvider>
      <div className={cn(
        "w-screen h-screen flex flex-col overflow-hidden  bg-stone-50/80 dark:bg-stone-800/80 ",
        platform === "macos" && "rounded-2xl "
      )}>
        <HeaderBar />
        {viewMode === "big" ? <BigView /> : <QuickView />}
      </div>
    </TooltipProvider>
  );
}

export default HexHopApp;
