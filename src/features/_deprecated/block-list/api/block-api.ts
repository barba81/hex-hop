import { invoke } from "@tauri-apps/api/core";

export type BlockOrder = { blockId: number; blockOrder: number };

export type BlockMove = { blockId: number; parentPaletteId: string | null };

/** One structural change. The backend applies it in one transaction: restore, moves, orders, soft delete. */
export type BlockChanges = {
  restore?: number[];
  moves?: BlockMove[];
  orders?: BlockOrder[];
  softDelete?: number[];
};

export const blockApi = {
  applyBlockChanges: (changes: BlockChanges) => invoke<void>("apply_block_changes", { changes }),

  /** Soft deletes every block except gradients (hidden for now) and returns the deleted ids, palette children included. */
  softDeleteClipboard: () => invoke<number[]>("soft_delete_clipboard"),
};
