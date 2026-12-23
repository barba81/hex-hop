import type { BlockOrder } from "@/features/_deprecated/block-list/api/block-api";
import type { BlocksSnapshot } from "@/stores/blocks-store";

/** The order of a whole list for the backend: newest first, so the first block gets the highest number. */
export const listOrders = (blockIds: number[]): BlockOrder[] =>
  blockIds.map((blockId, index) => ({ blockId, blockOrder: blockIds.length - index }));

/**
 * The orders of every list a `restoreBlocks(snapshot)` would change, as they will look after it:
 * each list the removed blocks sat in, plus the child list of each removed palette.
 */
export const restoredListOrders = (
  snapshot: BlocksSnapshot,
  blockPaletteList: Record<string, number[]>,
): BlockOrder[] => {
  const lists: Record<string, number[]> = {};

  // Lowest index first, the same way `restoreBlocks` puts them back.
  const positions = [...snapshot.positions].sort((a, b) => a.index - b.index);
  for (const { blockId, parentKey, index } of positions) {
    const list = (lists[parentKey] ??= [...(blockPaletteList[parentKey] ?? [])]);
    list.splice(Math.min(index, list.length), 0, blockId);
  }

  return [
    ...Object.values(lists).flatMap(listOrders),
    ...Object.values(snapshot.childLists).flatMap(listOrders),
  ];
};

/** Where a moved block lands in its new list: the top, the bottom, or right after another block. */
export type Placement = "start" | "end" | { after: number };

/** The index `placement` points at in `list`, where `list` no longer holds the moved block. `-1` when `after` is gone. */
export const placementIndex = (list: number[], placement: Placement) => {
  if (placement === "start") return 0;
  if (placement === "end") return list.length;
  const afterIndex = list.indexOf(placement.after);
  return afterIndex === -1 ? -1 : afterIndex + 1;
};
