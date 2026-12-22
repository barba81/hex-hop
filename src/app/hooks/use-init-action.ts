import { startupApi } from "@/api/startup-api";
import { moveWindow, Position } from "@tauri-apps/plugin-positioner";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { setViewMode } from "@/stores/app-status-store";
import { setWindowFocusAttribute } from "@/lib/window-focus";
import { setAll, setLoadStatus } from "@/stores/blocks-store";
import { setActiveCopyFormulaId, setFormulas } from "@/stores/settings-store";

let isInitialized = false;

export const useInitializeApp = async () => {
  if (isInitialized) return;
  isInitialized = true;

  await moveWindow(Position.TopRight);
  await initData();
  await initAppEvent();
};

/** Loads blocks, copy formulas and the active formula together. Only fills the stores when all three succeed. Also the Retry handler. */
export const initData = async () => {
  setLoadStatus("loading");

  try {
    const [blocks, copyFormulas, activeCopyFormulaId] = await Promise.all([
      startupApi.loadState(),
      startupApi.getAllCopyFormulas(),
      startupApi.getActiveCopyFormulaId(),
    ]);

    setFormulas(copyFormulas);
    setActiveCopyFormulaId(activeCopyFormulaId);
    setAll(blocks);
  } catch (error) {
    console.error("Couldn't load your colors", error);
    setLoadStatus("error");
  }
};

const initAppEvent = async () => {
  const appWindow = getCurrentWebviewWindow();
  // Read the current focus first, so the window starts in the right state before any event.
  setWindowFocusAttribute(await appWindow.isFocused());
  await appWindow.listen("tauri://focus", () => setWindowFocusAttribute(true));
  await appWindow.listen("tauri://blur", () => setWindowFocusAttribute(false));

  // Maximized = big view, normal size = quick view. Covers the header buttons and any OS maximize.
  const syncViewMode = async () => setViewMode((await appWindow.isMaximized()) ? "big" : "quick");
  await syncViewMode();
  await appWindow.onResized(syncViewMode);
};
