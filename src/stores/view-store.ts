import { create } from "zustand";

/** The main screens. Switching is plain state, no router: the app decides what "back" means. */
export type View = "clipboard" | "gradient" | "palette" | "quick-palette" | "import-export" | "settings";

export type SettingsTab = "color-block" | "gradient-block" | "palette-block" | "danger-settings";

type ViewState = {
  view: View;
  /** Kept while you are on other views, so Settings reopens on the last tab. */
  settingsTab: SettingsTab;
};

export const useViewStore = create<ViewState>()(() => ({
  view: "clipboard",
  settingsTab: "color-block",
}));

/* ------------------------------ actions ------------------------------ */

export const setView = (view: View) => useViewStore.setState({ view });

export const setSettingsTab = (settingsTab: SettingsTab) => useViewStore.setState({ settingsTab });

/* ------------------------------ selector hooks ------------------------------ */

export const useView = () => useViewStore((state) => state.view);

export const useSettingsTab = () => useViewStore((state) => state.settingsTab);
