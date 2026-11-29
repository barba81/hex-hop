import { beforeEach, describe, expect, it } from "vitest";
import { rootBlockId } from "@/config/constants";
import { listOrders, placementIndex, restoredListOrders } from "@/features/block-list/utils/block-order";
import type { BlocksSnapshot } from "@/stores/blocks-store";
import { removeBlocks, restoreBlocks, setAll, useBlocksStore } from "@/stores/blocks-store";
import { color, palette } from "@/test/block-fixtures";

const emptySnapshot = (): BlocksSnapshot => ({ entities: [], positions: [], childLists: {} });

describe("listOrders", () => {
  it("numbers a list newest first, so the first block gets the highest order", () => {
    expect(listOrders([7, 3, 9])).toEqual([
      { blockId: 7, blockOrder: 3 },
      { blockId: 3, blockOrder: 2 },
      { blockId: 9, blockOrder: 1 },
    ]);
  });

  it("returns nothing for an empty list", () => {
    expect(listOrders([])).toEqual([]);
  });
});

describe("placementIndex", () => {
  const list = [10, 20, 30];

  it("puts 'start' at the top", () => {
    expect(placementIndex(list, "start")).toBe(0);
  });

  it("puts 'end' at the bottom", () => {
    expect(placementIndex(list, "end")).toBe(3);
  });

  it("puts { after } right after that block", () => {
    expect(placementIndex(list, { after: 20 })).toBe(2);
  });

  it("puts { after } the last block at the bottom", () => {
    expect(placementIndex(list, { after: 30 })).toBe(3);
  });

  it("returns -1 when the block to land after is gone", () => {
    expect(placementIndex(list, { after: 99 })).toBe(-1);
  });

  it("puts 'start' and 'end' at 0 in an empty list", () => {
    expect(placementIndex([], "start")).toBe(0);
    expect(placementIndex([], "end")).toBe(0);
  });
});

describe("restoredListOrders", () => {
  it("returns nothing for an empty snapshot", () => {
    expect(restoredListOrders(emptySnapshot(), { [rootBlockId]: [1, 2] })).toEqual([]);
  });

  it("orders the list a removed block goes back into, with the block at its old index", () => {
    const snapshot: BlocksSnapshot = {
      ...emptySnapshot(),
      positions: [{ blockId: 2, parentKey: rootBlockId, index: 1 }],
    };

    expect(restoredListOrders(snapshot, { [rootBlockId]: [1, 3] })).toEqual(listOrders([1, 2, 3]));
  });

  it("puts several blocks from one list back lowest index first", () => {
    const snapshot: BlocksSnapshot = {
      ...emptySnapshot(),
      positions: [
        { blockId: 4, parentKey: rootBlockId, index: 3 },
        { blockId: 1, parentKey: rootBlockId, index: 0 },
      ],
    };

    expect(restoredListOrders(snapshot, { [rootBlockId]: [2, 3] })).toEqual(listOrders([1, 2, 3, 4]));
  });

  it("puts a block at the end when its old index is past the end of the list", () => {
    const snapshot: BlocksSnapshot = {
      ...emptySnapshot(),
      positions: [{ blockId: 9, parentKey: rootBlockId, index: 5 }],
    };

    expect(restoredListOrders(snapshot, { [rootBlockId]: [1] })).toEqual(listOrders([1, 9]));
  });

  it("also orders the child list of each removed palette", () => {
    const snapshot: BlocksSnapshot = {
      ...emptySnapshot(),
      positions: [{ blockId: 10, parentKey: rootBlockId, index: 0 }],
      childLists: { pal: [11, 12] },
    };

    expect(restoredListOrders(snapshot, { [rootBlockId]: [1] })).toEqual([
      ...listOrders([10, 1]),
      ...listOrders([11, 12]),
    ]);
  });

  it("does not change the lists it was given", () => {
    const lists = { [rootBlockId]: [1, 3] };
    const snapshot: BlocksSnapshot = {
      ...emptySnapshot(),
      positions: [{ blockId: 2, parentKey: rootBlockId, index: 1 }],
    };

    restoredListOrders(snapshot, lists);

    expect(lists[rootBlockId]).toEqual([1, 3]);
  });

  describe("agrees with restoreBlocks", () => {
    beforeEach(() => {
      setAll([color(1), palette(10, "pal", [color(11, "pal"), color(12, "pal")]), color(2), color(3)]);
    });

    it("sends the backend exactly the order restoreBlocks puts back on screen", () => {
      const snapshot = removeBlocks([10, 3]);
      const orders = restoredListOrders(snapshot, useBlocksStore.getState().blockPaletteList);

      restoreBlocks(snapshot);
      const { blockPaletteList } = useBlocksStore.getState();

      expect(orders).toEqual([...listOrders(blockPaletteList[rootBlockId]), ...listOrders(blockPaletteList.pal)]);
    });
  });
});
