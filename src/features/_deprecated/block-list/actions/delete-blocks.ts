import { closeEditor } from "@/features/_deprecated/block-list/actions/edit-color";
import { blockApi } from "@/features/_deprecated/block-list/api/block-api";
import {
  pushBlockListStep,
  runBlockListAction,
} from "@/features/_deprecated/block-list/stores/block-list-history";
import { getEditedBlockId } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { restoredListOrders } from "@/features/_deprecated/block-list/utils/block-order";
import { removeBlocks, restoreBlocks, useBlocksStore } from "@/stores/blocks-store";
import type { BlocksSnapshot } from "@/stores/blocks-store";

/** `blockIds` plus the children of every palette among them. The backend has no hidden cascade, so the client lists them all. */
const withPaletteChildren = (blockIds: number[]) => {
  const { blocksById, blockPaletteList } = useBlocksStore.getState();
  const all = new Set<number>();
  for (const blockId of blockIds) {
    const entity = blocksById[blockId];
    if (!entity) continue;
    all.add(blockId);
    if (entity.kind === "palette") for (const childId of blockPaletteList[entity.id] ?? []) all.add(childId);
  }
  return [...all];
};

/** Closes the editor first when it shows one of the blocks, so its edit step lands before the delete. */
const closeEditorIfIn = (blockIds: number[]) => {
  const editedBlockId = getEditedBlockId();
  if (editedBlockId !== null && withPaletteChildren(blockIds).includes(editedBlockId)) void closeEditor();
};

/** Pushes the undo step for blocks that were just soft deleted and removed from the store. */
const pushDeleteStep = (label: string, blockIds: number[], removed: BlocksSnapshot) => {
  let snapshot = removed;
  const allIds = snapshot.entities.map((entity) => entity.blockId);

  pushBlockListStep({
    label,
    undo: async () => {
      const orders = restoredListOrders(snapshot, useBlocksStore.getState().blockPaletteList);
      await blockApi.applyBlockChanges({ restore: allIds, orders });
      restoreBlocks(snapshot);
    },
    redo: async () => {
      await blockApi.applyBlockChanges({ softDelete: allIds });
      snapshot = removeBlocks(blockIds);
    },
  });
};

/** Deletes blocks. A palette takes its colors with it. */
export const deleteBlocks = (blockIds: number[]) => {
  const label = "delete";
  closeEditorIfIn(blockIds);

  return runBlockListAction(label, async () => {
    const allIds = withPaletteChildren(blockIds);
    if (allIds.length === 0) return;

    await blockApi.applyBlockChanges({ softDelete: allIds });
    pushDeleteStep(label, blockIds, removeBlocks(blockIds));
  });
};

/** Deletes every block in the clipboard (gradients stay while they are hidden). */
export const clearClipboard = () => {
  const label = "clear the clipboard";
  if (getEditedBlockId() !== null) void closeEditor();

  return runBlockListAction(label, async () => {
    const deletedIds = await blockApi.softDeleteClipboard();
    if (deletedIds.length === 0) return;

    pushDeleteStep(label, deletedIds, removeBlocks(deletedIds));
  });
};
