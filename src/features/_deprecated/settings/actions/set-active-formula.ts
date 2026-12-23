import { colorFormulaApi } from "@/features/_deprecated/settings/api/color-formula-api";
import { runSettingsAction } from "@/features/_deprecated/settings/stores/settings-history";
import { setActiveCopyFormulaId, useSettingsStore } from "@/stores/settings-store";

/** Picks the copy format that copy uses, and saves it (AC-10). Not undoable: a selection, not data. */
export const setActiveFormula = (id: string) =>
  runSettingsAction("pick the copy format", async () => {
    const { copyFormulas, activeCopyFormulaId } = useSettingsStore.getState();
    if (id === activeCopyFormulaId || !copyFormulas.some((x) => x.id === id)) return;

    await colorFormulaApi.setActiveFormulaId(id);
    setActiveCopyFormulaId(id);
  });
