import type { AppStore, ImmerStateCreator } from "@/stores/app-store";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";

export interface SettingsSlice {
  copyCopyFormulas: ColorCopyFormula[];
  colorCopyFormulaActiveId: string | null,
}

export const createSettingsSlice: ImmerStateCreator<AppStore, SettingsSlice> = () => ({
  colorCopyFormulaActiveId: null,
  copyCopyFormulas: [],
});

