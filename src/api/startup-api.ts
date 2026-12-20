import { invoke } from "@tauri-apps/api/core";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { activeCopyFormulaKey } from "@/config/constants";
import type { BlockEntity } from "@/types/block";

export const startupApi = {
  loadState: () => invoke<BlockEntity[]>("load_state"),
  getAllCopyFormulas: () => invoke<ColorCopyFormula[]>("get_all_color_copy_formula"),
  getActiveCopyFormulaId: () => invoke<string | null>("get_setting", { key: activeCopyFormulaKey }),
};
