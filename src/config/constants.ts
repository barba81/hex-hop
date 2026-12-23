export const defaultInputColor = "#3b82f6";
export const rootBlockId = "-1";
export const maxHistory = 50;
export const activeCopyFormulaKey = "active_copy_formula_id";
export const gradientsEnabled = false;

/** The quick view's fixed window size. Keep in step with the window in src-tauri/tauri.conf.json. */
export const quickWindowSize = { width: 350, height: 550 };
/** The big views' window size the first time it opens (centered). After that it reopens as you left it. */
export const bigWindowDefaultSize = { width: 1000, height: 700 };
/** The big views' window can be resized, but not below this. */
export const bigWindowMinSize = { width: 700, height: 500 };
