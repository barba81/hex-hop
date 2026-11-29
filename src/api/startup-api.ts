import { invoke } from "@tauri-apps/api/core";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { activeCopyFormulaKey } from "@/config/constants";
import type { BlockEntity } from "@/types/block";

export const startupApi = {
  /** Every saved block, top level list first, palettes with their children nested. */
  loadState: () => invoke<BlockEntity[]>("load_state"),

  getAllCopyFormulas: () => invoke<ColorCopyFormula[]>("get_all_color_copy_formula"),

  /** `null` when no formula has been picked yet. */
  getActiveCopyFormulaId: () =>
    invoke<string | null>("get_setting", { key: activeCopyFormulaKey }),
};
