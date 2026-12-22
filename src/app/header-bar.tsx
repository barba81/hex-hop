import { platform as getPlatform } from "@tauri-apps/plugin-os";
import MacHeaderButton from "@/components/window-controls/mac-header-button";
import WindowsHeaderButton from "@/components/window-controls/windows-header-button";
import { useViewMode } from "@/stores/app-status-store";
import { cn } from "cn";
import { ThemeToggleButton } from "@/components/theme/theme-toggle";

const platform = getPlatform();

const HeaderBar = () => {
  const isBigView = useViewMode() === "big";

  return (
    <div
      data-tauri-drag-region
      className=" flex w-full justify-between items-center gap-2 select-none px-1 bg-background "
    >
      {platform === "macos" && <MacHeaderButton />}
      <div className={cn(" flex justify-center items-center gap-1",
        platform !== "macos" && "flex-row-reverse"
      )} >
        <ThemeToggleButton />
      </div>
      {platform !== "macos" && (
        <WindowsHeaderButton
          isMaximized={isBigView}
          maximizeLabel="Switch to big view"
          restoreLabel="Switch to quick view"
        />
      )}
    </div>
  );
};

export default HeaderBar;
