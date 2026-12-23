import { getCurrentWindow } from "@tauri-apps/api/window";

export const setWindowFocusAttribute = (focused: boolean) => {
  document.documentElement.dataset.appFocus = String(focused);
};

/** Keeps <html data-app-focus> in sync with the window's focus, starting from its current state. */
export const watchWindowFocus = async () => {
  const appWindow = getCurrentWindow();
  setWindowFocusAttribute(await appWindow.isFocused());
  await appWindow.onFocusChanged(({ payload: focused }) => setWindowFocusAttribute(focused));
};
