import type { ColorCopyFormula} from "@/config/color-copy-formulas";
import { defaultColorCopyFormula } from "@/config/color-copy-formulas";
import { removeFormula, upsertFormula, useSettingsStore } from "@/stores/settings-store";
import { invoke } from "@tauri-apps/api/core";

export const addNewColorCopyBlock = async () => {
  const newCopyFormula = await invoke<ColorCopyFormula>("create_color_copy_formula", {
    colorCopyFormula: { ...defaultColorCopyFormula, id: crypto.randomUUID() },
  });

  upsertFormula(newCopyFormula);
};

export const flipColorCopyBlockVisibility = async (copyBlockId: string) => {
  const currentList = useSettingsStore.getState().copyFormulas;
  const oldBlock = currentList.find((x) => x.id === copyBlockId);

  if (!oldBlock) return;

  const newCopyFormula = await invoke<ColorCopyFormula>("update_color_copy_formula", {
    colorCopyFormula: { ...oldBlock, enabled: !oldBlock.enabled },
  });

  upsertFormula(newCopyFormula);
};

export const deleteColorCopyBlock = async (copyBlockId: string) => {
  await invoke("delete_color_copy_formula", {
    colorFormulaId: copyBlockId,
  });

  removeFormula(copyBlockId);
};

// Build plan step 7 saves the pick with set_setting.
export const setColorCopyFormulaActive = async (_copyBlockId: string) => {
  // useSettingStore.setState((state) => {
  //    state.colorCopyFormulaActiveId = copyBlockId;
  // });
};
