import { create } from "zustand";

/** Every screen of the app, shown by app/router.tsx. Plain state, no router library: the app decides what "back" means. */
export type View =
  | "quick"
  | "clipboard"
  | "gradient"
  | "palette"
  | "quick-palette"
  | "import-export"
  | "settings"
  | "components";

export type SettingsTab = "color-block" | "gradient-block" | "palette-block" | "danger-settings";

type ViewState = {
  view: View;
  /** Kept while you are on other views, so Settings reopens on the last tab. */
  settingsTab: SettingsTab;
};

export const useViewStore = create<ViewState>()(() => ({
  view: "quick",
  settingsTab: "color-block",
}));

/* ------------------------------ actions ------------------------------ */

export const setView = (view: View) => useViewStore.setState({ view });

export const setSettingsTab = (settingsTab: SettingsTab) => useViewStore.setState({ settingsTab });

/* ------------------------------ selector hooks ------------------------------ */

export const useView = () => useViewStore((state) => state.view);

export const useSettingsTab = () => useViewStore((state) => state.settingsTab);
