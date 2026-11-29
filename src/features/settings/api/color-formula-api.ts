import { invoke } from "@tauri-apps/api/core";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { activeCopyFormulaKey } from "@/config/constants";

export const colorFormulaApi = {
  createFormula: (colorCopyFormula: ColorCopyFormula) =>
    invoke<ColorCopyFormula>("create_color_copy_formula", { colorCopyFormula }),

  /** Saves every field, including `enabled` (show or hide). */
  updateFormula: (colorCopyFormula: ColorCopyFormula) =>
    invoke<ColorCopyFormula>("update_color_copy_formula", { colorCopyFormula }),

  /** Soft delete, so undo can bring it back with `restoreFormula`. */
  deleteFormula: (colorFormulaId: string) => invoke<void>("delete_color_copy_formula", { colorFormulaId }),

  restoreFormula: (colorFormulaId: string) => invoke<void>("restore_color_copy_formula", { colorFormulaId }),

  setActiveFormulaId: (id: string) => invoke<void>("set_setting", { key: activeCopyFormulaKey, value: id }),

  clearActiveFormulaId: () => invoke<void>("delete_setting", { key: activeCopyFormulaKey }),
};
