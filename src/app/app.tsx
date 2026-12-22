import "@/app/globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { platform as getPlatform } from "@tauri-apps/plugin-os";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "cn";
import HeaderBar from "@/app/layouts/app-header/app-header-bar";
import { useInitializeApp } from "@/app/hooks/use-init-action";
import BigView from "@/app/layouts/big-view/big-view";
import { useViewMode } from "@/stores/app-status-store";
import ClipboardPage from "@/app/views/clipboard-page";

const platform = getPlatform();

function HexHopApp() {
useInitializeApp();
const viewMode = useViewMode();


  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme" >
      <TooltipProvider >
        <div className={cn(
          "w-screen h-screen flex flex-col overflow-hidden  bg-stone-50/80 dark:bg-stone-800/80 ",
          platform === "macos" && "rounded-2xl "
        )}>
          <HeaderBar />
          {viewMode === "big" ? <BigView /> : <ClipboardPage />}
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default HexHopApp;
