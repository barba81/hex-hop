import { beforeEach, describe, expect, it } from "vitest";
import { rootBlockId } from "@/config/constants";
import {
  insertBlock,
  moveBlock,
  removeBlocks,
  restoreBlocks,
  setAll,
  setLoadStatus,
  updateBlock,
  useBlocksStore,
} from "@/stores/blocks-store";
import { color, palette } from "@/test/block-fixtures";

const state = () => useBlocksStore.getState();

/** Deep copies of the two block maps, to compare before and after. */
const snapshotState = () => structuredClone({ blocksById: state().blocksById, blockPaletteList: state().blockPaletteList });

/**
 * Top level list: color 1, palette "pal" (block 10, holding colors 11 and 12), color 2, color 3.
 * A second, empty palette "empty" (block 20) sits at the bottom.
 */
const loadFixture = () =>
  setAll([
    color(1),
    palette(10, "pal", [color(11, "pal"), color(12, "pal")]),
    color(2),
    color(3),
    palette(20, "empty"),
  ]);

describe("blocks store", () => {
  beforeEach(() => {
    loadFixture();
  });

  describe("setAll", () => {
    it("keeps the top level list in the order load_state sent it", () => {
      expect(state().blockPaletteList[rootBlockId]).toEqual([1, 10, 2, 3, 20]);
    });

    it("moves each palette's children into their own list", () => {
      expect(state().blockPaletteList.pal).toEqual([11, 12]);
      expect(state().blockPaletteList.empty).toEqual([]);
    });

    it("stores palettes without their nested children", () => {
      const stored = state().blocksById[10];

      expect(stored.kind === "palette" && stored.blocks).toBeNull();
    });

    it("stores every block, palette children included", () => {
      expect(Object.keys(state().blocksById).map(Number).sort((a, b) => a - b)).toEqual([1, 2, 3, 10, 11, 12, 20]);
    });

    it("marks the store ready", () => {
      setLoadStatus("loading");

      loadFixture();

      expect(state().loadStatus).toBe("ready");
    });

    it("replaces whatever was loaded before", () => {
      setAll([color(5)]);

      expect(state().blocksById).toEqual({ 5: color(5) });
      expect(state().blockPaletteList).toEqual({ [rootBlockId]: [5] });
    });
  });

  describe("insertBlock", () => {
    it("puts the block at the given index in the list", () => {
      insertBlock(color(7), rootBlockId, 1);

      expect(state().blockPaletteList[rootBlockId]).toEqual([1, 7, 10, 2, 3, 20]);
      expect(state().blocksById[7]).toMatchObject({ kind: "color", id: "color-7" });
    });

    it("sets a color's parent palette when it goes into a palette", () => {
      insertBlock(color(7), "pal", 0);

      expect(state().blockPaletteList.pal).toEqual([7, 11, 12]);
      expect(state().blocksById[7]).toMatchObject({ parentPaletteId: "pal" });
    });

    it("clears a color's parent palette when it goes into the top level list", () => {
      insertBlock(color(7, "pal"), rootBlockId, 0);

      expect(state().blocksById[7]).toMatchObject({ parentPaletteId: undefined });
    });

    it("gives a new palette an empty child list and stores it without children", () => {
      insertBlock(palette(30, "fresh", [color(31, "fresh")]), rootBlockId, 0);

      expect(state().blockPaletteList.fresh).toEqual([]);
      const stored = state().blocksById[30];
      expect(stored.kind === "palette" && stored.blocks).toBeNull();
    });
  });

  describe("updateBlock", () => {
    it("merges the changed fields into the block", () => {
      updateBlock(1, { name: "Sky" });

      expect(state().blocksById[1]).toMatchObject({ name: "Sky", r: 0.5 });
    });

    it("does nothing when the block is gone", () => {
      const before = snapshotState();

      updateBlock(999, { name: "Ghost" });

      expect(snapshotState()).toEqual(before);
    });
  });

  describe("moveBlock", () => {
    it("moves a block to a new spot in the same list", () => {
      moveBlock(3, rootBlockId, 0);

      expect(state().blockPaletteList[rootBlockId]).toEqual([3, 1, 10, 2, 20]);
    });

    it("moves a color into a palette and sets its parent", () => {
      moveBlock(2, "pal", 1);

      expect(state().blockPaletteList[rootBlockId]).toEqual([1, 10, 3, 20]);
      expect(state().blockPaletteList.pal).toEqual([11, 2, 12]);
      expect(state().blocksById[2]).toMatchObject({ parentPaletteId: "pal" });
    });

    it("moves a color out of a palette and clears its parent", () => {
      moveBlock(11, rootBlockId, 0);

      expect(state().blockPaletteList.pal).toEqual([12]);
      expect(state().blockPaletteList[rootBlockId]).toEqual([11, 1, 10, 2, 3, 20]);
      expect(state().blocksById[11]).toMatchObject({ parentPaletteId: undefined });
    });

    it("moves a color between two palettes", () => {
      moveBlock(11, "empty", 0);

      expect(state().blockPaletteList.pal).toEqual([12]);
      expect(state().blockPaletteList.empty).toEqual([11]);
      expect(state().blocksById[11]).toMatchObject({ parentPaletteId: "empty" });
    });

    it("does nothing when the block is gone", () => {
      const before = snapshotState();

      moveBlock(999, rootBlockId, 0);

      expect(snapshotState()).toEqual(before);
    });
  });

  describe("removeBlocks", () => {
    it("removes the block and its spot in the list", () => {
      removeBlocks([2]);

      expect(state().blocksById[2]).toBeUndefined();
      expect(state().blockPaletteList[rootBlockId]).toEqual([1, 10, 3, 20]);
    });

    it("takes a palette's children and child list with it", () => {
      removeBlocks([10]);

      expect(state().blocksById[10]).toBeUndefined();
      expect(state().blocksById[11]).toBeUndefined();
      expect(state().blocksById[12]).toBeUndefined();
      expect(state().blockPaletteList.pal).toBeUndefined();
    });

    it("records where each removed block sat, and each removed palette's child list", () => {
      const snapshot = removeBlocks([2, 10]);

      expect(snapshot.positions).toEqual([
        { blockId: 2, parentKey: rootBlockId, index: 2 },
        { blockId: 10, parentKey: rootBlockId, index: 1 },
      ]);
      expect(snapshot.childLists).toEqual({ pal: [11, 12] });
      expect(snapshot.entities.map((entity) => entity.blockId)).toEqual([2, 10, 11, 12]);
    });

    it("lists a palette child only once when it is also named on its own", () => {
      const snapshot = removeBlocks([10, 11]);

      expect(snapshot.entities.map((entity) => entity.blockId)).toEqual([10, 11, 12]);
      // The child rides along in the palette's child list, so it gets no position of its own.
      expect(snapshot.positions).toEqual([{ blockId: 10, parentKey: rootBlockId, index: 1 }]);
    });

    it("ignores ids that are not in the store", () => {
      const snapshot = removeBlocks([999, 999]);

      expect(snapshot).toEqual({ entities: [], positions: [], childLists: {} });
      expect(state().blockPaletteList[rootBlockId]).toEqual([1, 10, 2, 3, 20]);
    });
  });

  describe("restoreBlocks", () => {
    it("puts one removed color back exactly where it was", () => {
      const before = snapshotState();

      restoreBlocks(removeBlocks([2]));

      expect(snapshotState()).toEqual(before);
    });

    it("puts a removed palette back with its children in the same order", () => {
      const before = snapshotState();

      restoreBlocks(removeBlocks([10]));

      expect(snapshotState()).toEqual(before);
    });

    it("puts a removed palette child back inside its palette", () => {
      const before = snapshotState();

      restoreBlocks(removeBlocks([12]));

      expect(snapshotState()).toEqual(before);
    });

    it("puts several blocks from different lists back in place", () => {
      const before = snapshotState();

      restoreBlocks(removeBlocks([1, 10, 3, 20]));

      expect(snapshotState()).toEqual(before);
    });

    it("puts the whole list back after everything was removed (clear the clipboard)", () => {
      const before = snapshotState();

      restoreBlocks(removeBlocks([...state().blockPaletteList[rootBlockId]]));

      expect(snapshotState()).toEqual(before);
    });
  });
});
