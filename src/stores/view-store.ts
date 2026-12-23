import {
  getCurrentWindow,
  LogicalSize,
  type PhysicalPosition,
  type PhysicalSize,
} from "@tauri-apps/api/window";
import { moveWindow, Position } from "@tauri-apps/plugin-positioner";
import { bigWindowDefaultSize, bigWindowMinSize, quickWindowSize } from "@/config/constants";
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

/** Every view except the quick one: they show in the big (maximized) window. */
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

/**
 * Quick → the last big view, in a resizable window at its last size (first time: default, centered).
 * Big → the quick view, in the small fixed window at the top right. Never maximizes.
 */
export const toggleBigView = async () => {
  const { view, lastBigView } = useViewStore.getState();
  const appWindow = getCurrentWindow();

  if (view === "quick") {
    setView(lastBigView);
    await appWindow.setResizable(true);
    await appWindow.setMinSize(toLogical(bigWindowMinSize));
    if (lastBigBounds) {
      await appWindow.setSize(lastBigBounds.size);
      await appWindow.setPosition(lastBigBounds.position);
    } else {
      await appWindow.setSize(toLogical(bigWindowDefaultSize));
      await appWindow.center();
    }
    return;
  }

  // The user may have maximized it themselves; remember the normal size, not the maximized one.
  if (await appWindow.isMaximized()) await appWindow.unmaximize();
  lastBigBounds = { size: await appWindow.innerSize(), position: await appWindow.outerPosition() };

  setView("quick");
  await appWindow.setMinSize(null);
  await appWindow.setSize(toLogical(quickWindowSize));
  await appWindow.setResizable(false);
  await moveWindow(Position.TopRight);
};

export const setSettingsTab = (settingsTab: SettingsTab) => useViewStore.setState({ settingsTab });

/* ------------------------------ selector hooks ------------------------------ */

export const useView = () => useViewStore((state) => state.view);

export const useIsQuickView = () => useViewStore((state) => state.view === "quick");

export const useSettingsTab = () => useViewStore((state) => state.settingsTab);
