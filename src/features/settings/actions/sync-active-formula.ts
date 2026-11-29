import { toast } from "sonner";
import { colorFormulaApi } from "@/features/settings/api/color-formula-api";
import { pickActiveCopyFormula, setActiveCopyFormulaId, useSettingsStore } from "@/stores/settings-store";

/**
 * Applies the `useActiveCopyFormula` rule after a formula was deleted, hidden or brought back
 * (AC-11). When the saved pick is no longer usable, it saves the fallback (the first visible
 * formula by order), or removes the setting when none is left.
 *
 * Never throws: it runs after the formula change already succeeded (also inside undo and redo),
 * so a failure here must not make that step look failed. It logs and toasts instead.
 */
export const syncActiveFormula = async () => {
  const state = useSettingsStore.getState();
  const nextId = pickActiveCopyFormula(state)?.id ?? null;
  if (nextId === state.activeCopyFormulaId) return;

  try {
    if (nextId === null) await colorFormulaApi.clearActiveFormulaId();
    else await colorFormulaApi.setActiveFormulaId(nextId);
    setActiveCopyFormulaId(nextId);
  } catch (error) {
    console.error("Couldn't save the active copy format", error);
    toast.error("Couldn't save the active copy format. Try again.");
  }
};
