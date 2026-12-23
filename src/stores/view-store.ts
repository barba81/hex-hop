import {
  getCurrentWindow,
  LogicalSize,
  type PhysicalPosition,
  type PhysicalSize,
} from "@tauri-apps/api/window";
import { moveWindow, Position } from "@tauri-apps/plugin-positioner";
import { bigWindowDefaultSize, bigWindowMinSize, quickWindowSize } from "@/config/constants";
import { create } from "zustand";

export type View =
  | "quick"
  | "clipboard"
  | "gradient"
  | "palette"
  | "quick-palette"
  | "import-export"
  | "settings"
  | "components";

export type BigView = Exclude<View, "quick">;

export type SettingsTab = "color-block" | "gradient-block" | "palette-block" | "danger-settings";

type ViewState = {
  view: View;
  /** The big view to reopen when you switch from quick to big. */
  lastBigView: BigView;
  /** Kept while you are on other views, so Settings reopens on the last tab. */
  settingsTab: SettingsTab;
};

export const useViewStore = create<ViewState>()(() => ({
  view: "quick",
  lastBigView: "clipboard",
  settingsTab: "color-block",
}));

/* ------------------------------ actions ------------------------------ */

export const setView = (view: View) =>
  // The dev-only components gallery is not a place to come back to.
  useViewStore.setState(view === "quick" || view === "components" ? { view } : { view, lastBigView: view });

/* ------------------------------ quick ⇄ big window ------------------------------ */

const toLogical = ({ width, height }: { width: number; height: number }) => new LogicalSize(width, height);

/** Where the big window was when you left it. In memory only: a restart starts from the default again. */
let lastBigBounds: { size: PhysicalSize; position: PhysicalPosition } | null = null;


export const openBigView = async (view: BigView = useViewStore.getState().lastBigView) => {
  const appWindow = getCurrentWindow();

  setView(view);
  await appWindow.setResizable(true);
  await appWindow.setMinSize(toLogical(bigWindowMinSize));
  if (lastBigBounds) {
    await appWindow.setSize(lastBigBounds.size);
    await appWindow.setPosition(lastBigBounds.position);
  } else {
    await appWindow.setSize(toLogical(bigWindowDefaultSize));
    await appWindow.center();
  }
};

export const openQuickView = async () => {
  const appWindow = getCurrentWindow();

  // The user may have maximized it themselves; remember the normal size, not the maximized one.
  if (await appWindow.isMaximized()) await appWindow.unmaximize();
  lastBigBounds = { size: await appWindow.innerSize(), position: await appWindow.outerPosition() };

  setView("quick");
  await appWindow.setMinSize(null);
  await appWindow.setSize(toLogical(quickWindowSize));
  await appWindow.setResizable(false);
  await moveWindow(Position.TopRight);
};

export const toggleBigView = () =>
  useViewStore.getState().view === "quick" ? openBigView() : openQuickView();

export const setSettingsTab = (settingsTab: SettingsTab) => useViewStore.setState({ settingsTab });


export const useView = () => useViewStore((state) => state.view);

export const useIsQuickView = () => useViewStore((state) => state.view === "quick");

export const useSettingsTab = () => useViewStore((state) => state.settingsTab);
