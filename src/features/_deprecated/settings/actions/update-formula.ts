import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { syncActiveFormula } from "@/features/_deprecated/settings/actions/sync-active-formula";
import { colorFormulaApi } from "@/features/_deprecated/settings/api/color-formula-api";
import { pushSettingsStep, runSettingsAction } from "@/features/_deprecated/settings/stores/settings-history";
import { upsertFormula, useSettingsStore } from "@/stores/settings-store";

const label = "save the copy format";

const findFormula = (id: string) => useSettingsStore.getState().copyFormulas.find((x) => x.id === id);

const writeFormula = async (formula: ColorCopyFormula) => {
  // Skip when it was deleted in the meantime, so undo never writes to a missing row.
  if (!findFormula(formula.id)) return;
  const saved = await colorFormulaApi.updateFormula(formula);
  upsertFormula(saved);
  // A hide can hit the active formula, and an undo of that hide can bring it back.
  await syncActiveFormula();
};

/**
 * Saves a change to one copy format as one undo step. `change` runs inside the queue on the
 * last saved values, so two fast clicks build on each other instead of sending the same value.
 */
const saveFormula = (id: string, change: (formula: ColorCopyFormula) => ColorCopyFormula) =>
  runSettingsAction(label, async () => {
    const before = findFormula(id);
    if (!before) return;

    await writeFormula(change(before));
    const after = findFormula(id);
    if (!after) return;

    pushSettingsStep({
      label,
      undo: () => writeFormula(before),
      redo: () => writeFormula(after),
    });
  });

/** Saves an edited copy format. Undo writes the old values back, redo the new ones. */
export const updateFormula = (formula: ColorCopyFormula) => saveFormula(formula.id, () => formula);

/** Shows or hides a copy format. */
export const toggleFormulaVisibility = (id: string) =>
  saveFormula(id, (formula) => ({ ...formula, enabled: !formula.enabled }));
