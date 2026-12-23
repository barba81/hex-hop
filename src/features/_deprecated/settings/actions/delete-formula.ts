import { syncActiveFormula } from "@/features/_deprecated/settings/actions/sync-active-formula";
import { colorFormulaApi } from "@/features/_deprecated/settings/api/color-formula-api";
import { pushSettingsStep, runSettingsAction } from "@/features/_deprecated/settings/stores/settings-history";
import { removeFormula, upsertFormula, useSettingsStore } from "@/stores/settings-store";

const label = "delete the copy format";

/**
 * Soft deletes a copy format. When it was the active one, copy falls back to the first visible
 * formula (AC-11). Undo restores it; the fallback pick stays, since picking is not undoable.
 */
export const deleteFormula = (id: string) =>
  runSettingsAction(label, async () => {
    const formula = useSettingsStore.getState().copyFormulas.find((x) => x.id === id);
    if (!formula) return;

    const remove = async () => {
      await colorFormulaApi.deleteFormula(id);
      removeFormula(id);
      await syncActiveFormula();
    };

    await remove();

    pushSettingsStep({
      label,
      undo: async () => {
        await colorFormulaApi.restoreFormula(id);
        upsertFormula(formula);
        await syncActiveFormula();
      },
      redo: remove,
    });
  });
