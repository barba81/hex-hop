export const setWindowFocusAttribute = (focused: boolean) => {
  document.documentElement.dataset.appFocus = String(focused);
};
