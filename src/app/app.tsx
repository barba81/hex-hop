import "@/app/globals.css";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";
import { Toaster } from "sonner";
import { Outlet } from "react-router";
import { platform as getPlatform } from "@tauri-apps/plugin-os";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "cn";
import HeaderBar from "@/app/layouts/app-header/app-header-bar";
import { useInitializeApp } from "@/app/hooks/use-init-action";
import BigView from "@/app/layouts/big-view/big-view";
import { useViewMode } from "@/stores/app-status-store";

const platform = getPlatform();

// Sonner needs the theme passed in, since the app's own ThemeProvider owns it.
const AppToaster = () => {
  const { theme } = useTheme();
  return <Toaster position="top-center" theme={theme} richColors />;
};

function HexHopApp() {
useInitializeApp();
const viewMode = useViewMode();


  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme" >
      <TooltipProvider >
        <AppToaster />
        <div className={cn(
          "w-screen h-screen flex flex-col overflow-hidden  bg-stone-50/80 dark:bg-stone-800/80 ",
          platform === "macos" && "rounded-2xl "
        )}>
          <HeaderBar />
          {viewMode === "big" ? <BigView /> : <Outlet />}
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default HexHopApp;
