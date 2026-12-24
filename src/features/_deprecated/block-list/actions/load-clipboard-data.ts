import { startupApi } from "@/features/_deprecated/block-list/api/startup-api";
import { setAll, setLoadStatus } from "@/stores/blocks-store";
import { setActiveCopyFormulaId, setFormulas } from "@/stores/settings-store";

/**
 * Loads blocks, copy formulas and the active formula together. Only fills the stores when all
 * three succeed. Was part of app startup; call it before showing ClipboardLayout, and as its Retry.
 */
export const loadClipboardData = async () => {
  setLoadStatus("loading");

  try {
    const [blocks, copyFormulas, activeCopyFormulaId] = await Promise.all([
      startupApi.loadState(),
      startupApi.getAllCopyFormulas(),
      startupApi.getActiveCopyFormulaId(),
    ]);

    setFormulas(copyFormulas);
    setActiveCopyFormulaId(activeCopyFormulaId);
    setAll(blocks);
  } catch (error) {
    console.error("Couldn't load your colors", error);
    setLoadStatus("error");
  }
};
