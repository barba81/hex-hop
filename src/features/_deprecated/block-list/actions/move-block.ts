import { rootBlockId } from "@/config/constants";
import { blockApi } from "@/features/_deprecated/block-list/api/block-api";
import { pushBlockListStep, runBlockListAction } from "@/features/_deprecated/block-list/stores/block-list-history";
import { listOrders, placementIndex } from "@/features/_deprecated/block-list/utils/block-order";
import type { Placement } from "@/features/_deprecated/block-list/utils/block-order";
import { moveBlock, useBlocksStore } from "@/stores/blocks-store";

type Position = { parentKey: string; index: number };

const findPosition = (blockId: number): Position | null => {
  const { blockPaletteList } = useBlocksStore.getState();
  for (const [parentKey, list] of Object.entries(blockPaletteList)) {
    const index = list.indexOf(blockId);
    if (index !== -1) return { parentKey, index };
  }
  return null;
};

/**
 * Saves the move in one `apply_block_changes` call (the parent change, plus the whole order of
 * every list it touches), then moves it in the store. Returns where the block was, or `null`
 * when there was nothing to move.
 */
const applyMove = async (blockId: number, to: Position): Promise<Position | null> => {
  const from = findPosition(blockId);
  if (!from) return null;

  const { blockPaletteList } = useBlocksStore.getState();
  const fromList = blockPaletteList[from.parentKey].filter((id) => id !== blockId);
  const sameList = from.parentKey === to.parentKey;
  const toList = sameList ? fromList : [...(blockPaletteList[to.parentKey] ?? [])];
  const toIndex = Math.min(to.index, toList.length);

  if (sameList && toIndex === from.index) return null;
  toList.splice(toIndex, 0, blockId);

  await blockApi.applyBlockChanges({
    moves: sameList
      ? []
      : [{ blockId, parentPaletteId: to.parentKey === rootBlockId ? null : to.parentKey }],
    orders: sameList ? listOrders(toList) : [...listOrders(fromList), ...listOrders(toList)],
  });

  moveBlock(blockId, to.parentKey, toIndex);
  return from;
};

const runMove = (label: string, blockId: number, toParentKey: string, placement: Placement) =>
  runBlockListAction(label, async () => {
    // Resolve the drop spot inside the queue, so a drop made while an earlier move is saving still lands where it was aimed.
    const current = useBlocksStore.getState().blockPaletteList[toParentKey] ?? [];
    const index = placementIndex(
      current.filter((id) => id !== blockId),
      placement,
    );
    if (index === -1) return;

    const to = { parentKey: toParentKey, index };
    const from = await applyMove(blockId, to);
    if (!from) return;

    pushBlockListStep({
      label,
      undo: async () => {
        await applyMove(blockId, from);
      },
      redo: async () => {
        await applyMove(blockId, to);
      },
    });
  });

/** Moves a block to a new spot in the list it is already in. */
export const reorderBlock = (blockId: number, placement: Placement) => {
  const from = findPosition(blockId);
  if (!from) return Promise.resolve();
  return runMove("move the block", blockId, from.parentKey, placement);
};

/** Moves a color into a palette, out of one, or between two. `toParentKey` is a palette `id` or `rootBlockId`. */
export const moveToPalette = (blockId: number, toParentKey: string, placement: Placement) =>
  runMove("move the color", blockId, toParentKey, placement);
