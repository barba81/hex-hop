/* eslint-disable @typescript-eslint/no-restricted-imports -- shows deprecated code on purpose until it is replaced */
import SettingsNavigator from "@/features/_deprecated/settings/components/settings-navigator";
import { SettingsColorBlock } from "@/features/_deprecated/settings/components/settings-color-block";
import { SettingsDanger } from "@/features/_deprecated/settings/components/settings-danger";
import { SettingsGradientBlock } from "@/features/_deprecated/settings/components/settings-gradient-block";
import { SettingsPaletteBlock } from "@/features/_deprecated/settings/components/settings-palette-block";
import { gradientsEnabled } from "@/config/constants";
import { useSettingsTab } from "@/stores/view-store";

const SettingsTabContent = () => {
  const tab = useSettingsTab();

  switch (tab) {
    case "color-block":
      return <SettingsColorBlock />;
    case "gradient-block":
      // Hidden in the MVP (spec 0001, AC-16).
      return gradientsEnabled ? <SettingsGradientBlock /> : <SettingsColorBlock />;
    case "palette-block":
      return <SettingsPaletteBlock />;
    case "danger-settings":
      return <SettingsDanger />;
  }
};

export const SettingsPage = () => {
  return (
    <div className="flex h-full flex-col">
      <SettingsNavigator />
      <div className="h-full flex-1">
        <SettingsTabContent />
      </div>
    </div>
  );
};

export default SettingsPage;
