import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";

type SettingsState = {
  copyFormulas: ColorCopyFormula[];
  /** Saved in SQLite under `activeCopyFormulaKey`. `null` when none was picked. */
  activeCopyFormulaId: string | null;
};

export const useSettingsStore = create<SettingsState>()(() => ({
  copyFormulas: [],
  activeCopyFormulaId: null,
}));

/* ------------------------------ actions ------------------------------ */

export const setFormulas = (copyFormulas: ColorCopyFormula[]) => useSettingsStore.setState({ copyFormulas });

/**
 * Replaces the formula with the same id, or adds it before the first formula with a higher
 * `formulaOrder`, so a restored formula comes back at its old place.
 */
export const upsertFormula = (formula: ColorCopyFormula) =>
  useSettingsStore.setState(({ copyFormulas }) => {
    if (copyFormulas.some((x) => x.id === formula.id)) {
      return { copyFormulas: copyFormulas.map((x) => (x.id === formula.id ? formula : x)) };
    }
    const index = copyFormulas.findIndex((x) => x.formulaOrder > formula.formulaOrder);
    const at = index === -1 ? copyFormulas.length : index;
    return { copyFormulas: [...copyFormulas.slice(0, at), formula, ...copyFormulas.slice(at)] };
  });

export const removeFormula = (id: string) =>
  useSettingsStore.setState(({ copyFormulas }) => ({
    copyFormulas: copyFormulas.filter((x) => x.id !== id),
  }));

export const setActiveCopyFormulaId = (activeCopyFormulaId: string | null) =>
  useSettingsStore.setState({ activeCopyFormulaId });

/* ------------------------------ derived ------------------------------ */

const byOrder = (a: ColorCopyFormula, b: ColorCopyFormula) => a.formulaOrder - b.formulaOrder;

const enabledFormulas = (copyFormulas: ColorCopyFormula[]) =>
  copyFormulas.filter((x) => x.enabled).sort(byOrder);

/**
 * The formula copy uses: the active one when it exists and is enabled, else the
 * first enabled one by `formulaOrder`, else `null` (copy is disabled).
 * Plain function so settings actions can apply the same rule after a delete or hide.
 */
export const pickActiveCopyFormula = ({ copyFormulas, activeCopyFormulaId }: SettingsState) => {
  const active = copyFormulas.find((x) => x.id === activeCopyFormulaId);
  if (active?.enabled) return active;
  return enabledFormulas(copyFormulas)[0] ?? null;
};

/* ------------------------------ selector hooks ------------------------------ */

export const useCopyFormulas = () => useSettingsStore((state) => state.copyFormulas);

export const useEnabledCopyFormulas = () =>
  useSettingsStore(useShallow((state) => enabledFormulas(state.copyFormulas)));

export const useActiveCopyFormula = () => useSettingsStore(pickActiveCopyFormula);
