/**
 * Mirrors the window's focus onto <html data-app-focus="true|false">, which drives the
 * app-blur: Tailwind variant (see globals.css). CSS only: no React state, no re-renders.
 */
export const setWindowFocusAttribute = (focused: boolean) => {
  document.documentElement.dataset.appFocus = String(focused);
};
