import { platform as getPlatform } from "@tauri-apps/plugin-os";
import { cn } from "cn";
import AppRouter from "@/app/router";

const platform = getPlatform();

function HexHopApp() {
  return (
    <div className={cn(
      "w-screen h-screen flex flex-col overflow-hidden  bg-stone-50/80 dark:bg-stone-800/80 ",
      platform === "macos" && "rounded-2xl "
    )}>
      <AppRouter />
    </div>
  );
}

export default HexHopApp;
