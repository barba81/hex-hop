import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { syncActiveFormula } from "@/features/_deprecated/settings/actions/sync-active-formula";
import { colorFormulaApi } from "@/features/_deprecated/settings/api/color-formula-api";
import { pushSettingsStep, runSettingsAction } from "@/features/_deprecated/settings/stores/settings-history";
import { removeFormula, upsertFormula, useSettingsStore } from "@/stores/settings-store";

const label = "add the copy format";

/** Adds a visible copy format at the end of the list. Undo soft deletes it, redo restores it. */
export const createFormula = () =>
  runSettingsAction(label, async () => {
    const { copyFormulas } = useSettingsStore.getState();
    const highestOrder = Math.max(-1, ...copyFormulas.map((x) => x.formulaOrder));

    const draft: ColorCopyFormula = {
      id: crypto.randomUUID(),
      formulaName: "New format",
      formula: "#RRGGBB",
      formulaOrder: highestOrder + 1,
      enabled: true,
      iconId: null,
    };

    const saved = await colorFormulaApi.createFormula(draft);
    upsertFormula(saved);
    // The first visible formula becomes the pick when there was none.
    await syncActiveFormula();

    pushSettingsStep({
      label,
      undo: async () => {
        await colorFormulaApi.deleteFormula(saved.id);
        removeFormula(saved.id);
        await syncActiveFormula();
      },
      redo: async () => {
        await colorFormulaApi.restoreFormula(saved.id);
        upsertFormula(saved);
        await syncActiveFormula();
      },
    });
  });
