import type { ReactNode } from "react";
import GradientIcon from "@/components/icons/gradient-icon";
import { Palette, TriangleAlert, TvMinimal } from "lucide-react";
import { gradientsEnabled } from "@/config/constants";
import { SettingsRedoUndo } from "@/features/_deprecated/settings/components/settings-redo-undo";
import { setSettingsTab, useSettingsTab, type SettingsTab } from "@/stores/view-store";

type TabButtonProps = {
  tab: SettingsTab;
  danger?: boolean;
  children: ReactNode;
};

const TabButton = ({ tab, danger = false, children }: TabButtonProps) => {
  const isActive = useSettingsTab() === tab;
  const activeClass = danger ? "bg-destructive/20" : "bg-accent";

  return (
    <button
      type="button"
      aria-current={isActive ? "page" : undefined}
      onClick={() => setSettingsTab(tab)}
      className={`flex cursor-pointer items-center gap-1.5 rounded-md p-1.5 text-sm ${
        danger ? "text-destructive hover:bg-destructive/20" : ""
      } ${isActive ? activeClass : ""}`}
    >
      {children}
    </button>
  );
};

export const SettingsNavigator = () => {
  return (
    <div className="flex h-8 w-full gap-2 px-1 py-1 dark:bg-zinc-900">
      <TabButton tab="color-block">
        <TvMinimal size={15} />
        Color
      </TabButton>

      {/* Hidden in the MVP (spec 0001, AC-16). */}
      {gradientsEnabled ? (
        <TabButton tab="gradient-block">
          <GradientIcon size={15} />
          Gradient
        </TabButton>
      ) : null}

      <TabButton tab="palette-block">
        <Palette size={15} />
        Palette
      </TabButton>

      <TabButton tab="danger-settings" danger>
        <TriangleAlert size={15} />
        Danger
      </TabButton>

      <div className="ml-auto">
        <SettingsRedoUndo />
      </div>
    </div>
  );
};

export default SettingsNavigator;
