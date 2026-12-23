/**
 * Dark mode is the `.dark` class on <html>, which drives the dark: Tailwind variant (see globals.css).
 * CSS only: no React state, no provider. The choice is saved in localStorage.
 */
export type Theme = "light" | "dark";

// Same key the old ThemeProvider used, so a saved choice carries over.
const storageKey = "vite-ui-theme";
const defaultTheme: Theme = "dark";

const getSavedTheme = (): Theme => {
  const saved = localStorage.getItem(storageKey);
  return saved === "dark" || saved === "light" ? saved : defaultTheme;
};

export const setTheme = (theme: Theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem(storageKey, theme);
};

export const toggleTheme = () => {
  setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
};

export const applySavedTheme = () => {
  document.documentElement.classList.toggle("dark", getSavedTheme() === "dark");
};
