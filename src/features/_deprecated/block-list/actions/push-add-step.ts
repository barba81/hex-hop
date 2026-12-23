import { blockApi } from "@/features/_deprecated/block-list/api/block-api";
import { pushBlockListStep } from "@/features/_deprecated/block-list/stores/block-list-history";
import { restoredListOrders } from "@/features/_deprecated/block-list/utils/block-order";
import { removeBlocks, restoreBlocks, useBlocksStore } from "@/stores/blocks-store";
import type { BlocksSnapshot } from "@/stores/blocks-store";

/**
 * The undo step for a block that was just created: undo soft deletes it, redo restores it
 * at the index it had. Never calls a `create_*` command, so the block keeps its ids.
 */
export const pushAddStep = (label: string, blockId: number) => {
  // Filled by undo; redo only ever runs after an undo.
  let snapshot: BlocksSnapshot | null = null;

  pushBlockListStep({
    label,
    undo: async () => {
      await blockApi.applyBlockChanges({ softDelete: [blockId] });
      snapshot = removeBlocks([blockId]);
    },
    redo: async () => {
      if (!snapshot) return;
      const restoring = snapshot;
      // Send the whole list's order with the block back at its old index, so the database matches the screen.
      const orders = restoredListOrders(restoring, useBlocksStore.getState().blockPaletteList);

      await blockApi.applyBlockChanges({ restore: [blockId], orders });
      restoreBlocks(restoring);
    },
  });
};
