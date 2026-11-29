import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import type { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rootBlockId } from "@/config/constants";
import type * as MoveBlock from "@/features/block-list/actions/move-block";
import type { BlockChanges } from "@/features/block-list/api/block-api";
import type * as BlockListHistory from "@/features/block-list/stores/block-list-history";
import { listOrders } from "@/features/block-list/utils/block-order";
import type * as BlocksStore from "@/stores/blocks-store";
import { color, palette } from "@/test/block-fixtures";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

type Modules = {
  blocks: typeof BlocksStore;
  moves: typeof MoveBlock;
  history: typeof BlockListHistory;
  toast: typeof toast;
};

/** Every `apply_block_changes` payload the backend received, in order. */
let saved: BlockChanges[];
/** Set to make the next `apply_block_changes` calls fail, like a backend error. */
let failSaves: boolean;
let m: Modules;

const rootList = () => m.blocks.useBlocksStore.getState().blockPaletteList[rootBlockId];
const paletteList = (id: string) => m.blocks.useBlocksStore.getState().blockPaletteList[id];
const block = (blockId: number) => m.blocks.useBlocksStore.getState().blocksById[blockId];

beforeEach(async () => {
  // Fresh modules per test, so the undo history and write queue start empty.
  vi.resetModules();
  vi.stubGlobal("window", globalThis);
  vi.spyOn(console, "error").mockImplementation(() => {});

  saved = [];
  failSaves = false;
  mockIPC((cmd, payload) => {
    if (cmd !== "apply_block_changes") throw new Error(`unexpected command ${cmd}`);
    if (failSaves) throw new Error("database is locked");
    saved.push((payload as { changes: BlockChanges }).changes);
    return null;
  });

  m = {
    blocks: await import("@/stores/blocks-store"),
    moves: await import("@/features/block-list/actions/move-block"),
    history: await import("@/features/block-list/stores/block-list-history"),
    toast: (await import("sonner")).toast,
  };

  // Top level: palette "pal" (block 10, holding color 11), then colors 1, 2, 3. Palette "other" (block 20) is empty.
  m.blocks.setAll([palette(10, "pal", [color(11, "pal")]), color(1), color(2), color(3), palette(20, "other")]);
});

afterEach(() => {
  clearMocks();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("reorderBlock", () => {
  // covers: AC-12 (a reorder is saved as one transaction with the whole list order)
  it("moves the block in its list and saves the new order in one call", async () => {
    await m.moves.reorderBlock(3, "start");

    expect(rootList()).toEqual([3, 10, 1, 2, 20]);
    expect(saved).toEqual([{ moves: [], orders: listOrders([3, 10, 1, 2, 20]) }]);
  });

  it("puts the block right after the block it was dropped below", async () => {
    await m.moves.reorderBlock(1, { after: 3 });

    expect(rootList()).toEqual([10, 2, 3, 1, 20]);
  });

  it("saves nothing when the block is dropped where it already is", async () => {
    await m.moves.reorderBlock(2, { after: 1 });

    expect(saved).toEqual([]);
    expect(rootList()).toEqual([10, 1, 2, 3, 20]);
  });

  it("saves nothing when the block it should land after is gone", async () => {
    await m.moves.reorderBlock(2, { after: 999 });

    expect(saved).toEqual([]);
  });

  it("saves nothing for a block that is not in the store", async () => {
    await m.moves.reorderBlock(999, "start");

    expect(saved).toEqual([]);
  });

  // covers: AC-12 (two fast drags end in the same order on screen and in the database)
  it("saves two fast moves in order, each from the state the one before it left", async () => {
    const first = m.moves.reorderBlock(3, "start");
    const second = m.moves.reorderBlock(2, "start");
    await Promise.all([first, second]);

    expect(rootList()).toEqual([2, 3, 10, 1, 20]);
    expect(saved.map((changes) => changes.orders)).toEqual([
      listOrders([3, 10, 1, 2, 20]),
      listOrders([2, 3, 10, 1, 20]),
    ]);
  });
});

describe("moveToPalette", () => {
  it("moves a color into a palette, sets its parent and saves both lists", async () => {
    await m.moves.moveToPalette(2, "pal", "end");

    expect(rootList()).toEqual([10, 1, 3, 20]);
    expect(paletteList("pal")).toEqual([11, 2]);
    expect(block(2)).toMatchObject({ parentPaletteId: "pal" });
    expect(saved).toEqual([
      {
        moves: [{ blockId: 2, parentPaletteId: "pal" }],
        orders: [...listOrders([10, 1, 3, 20]), ...listOrders([11, 2])],
      },
    ]);
  });

  it("moves a color out of a palette and saves a null parent", async () => {
    await m.moves.moveToPalette(11, rootBlockId, "start");

    expect(paletteList("pal")).toEqual([]);
    expect(rootList()).toEqual([11, 10, 1, 2, 3, 20]);
    expect(saved[0].moves).toEqual([{ blockId: 11, parentPaletteId: null }]);
  });

  it("moves a color between two palettes", async () => {
    await m.moves.moveToPalette(11, "other", "start");

    expect(paletteList("pal")).toEqual([]);
    expect(paletteList("other")).toEqual([11]);
    expect(saved[0].moves).toEqual([{ blockId: 11, parentPaletteId: "other" }]);
  });
});

describe("undo and redo of a move", () => {
  it("undo puts the block back where it was and saves that", async () => {
    await m.moves.moveToPalette(2, "pal", "end");

    await m.history.undoBlockList();

    expect(rootList()).toEqual([10, 1, 2, 3, 20]);
    expect(paletteList("pal")).toEqual([11]);
    expect(block(2)).toMatchObject({ parentPaletteId: undefined });
    expect(saved[1]).toEqual({
      moves: [{ blockId: 2, parentPaletteId: null }],
      orders: [...listOrders([11]), ...listOrders([10, 1, 2, 3, 20])],
    });
  });

  it("redo moves the block again", async () => {
    await m.moves.reorderBlock(3, "start");
    await m.history.undoBlockList();

    await m.history.redoBlockList();

    expect(rootList()).toEqual([3, 10, 1, 2, 20]);
    expect(saved).toHaveLength(3);
  });

  it("adds no undo step for a drop that changed nothing", async () => {
    await m.moves.reorderBlock(2, { after: 1 });

    await m.history.undoBlockList();

    expect(saved).toEqual([]);
  });
});

describe("when the backend fails", () => {
  // covers: AC-8 (store untouched, error logged, toast names the action)
  it("leaves the store exactly as it was and shows a toast", async () => {
    const before = structuredClone(m.blocks.useBlocksStore.getState().blockPaletteList);
    failSaves = true;

    await m.moves.reorderBlock(3, "start");

    expect(m.blocks.useBlocksStore.getState().blockPaletteList).toEqual(before);
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't move the block. Try again.");
    expect(console.error).toHaveBeenCalled();
  });

  it("names a move into a palette in the toast", async () => {
    failSaves = true;

    await m.moves.moveToPalette(2, "pal", "end");

    expect(m.toast.error).toHaveBeenCalledWith("Couldn't move the color. Try again.");
    expect(rootList()).toEqual([10, 1, 2, 3, 20]);
    expect(paletteList("pal")).toEqual([11]);
  });

  it("adds no undo step for a move that failed", async () => {
    failSaves = true;
    await m.moves.reorderBlock(3, "start");
    failSaves = false;

    await m.history.undoBlockList();

    expect(saved).toEqual([]);
    expect(rootList()).toEqual([10, 1, 2, 3, 20]);
  });

  // covers: AC-8 (a failed undo stays on its list so you can try again)
  it("keeps the move undoable after a failed undo, and the retry works", async () => {
    await m.moves.reorderBlock(3, "start");
    failSaves = true;
    await m.history.undoBlockList();

    expect(rootList()).toEqual([3, 10, 1, 2, 20]);

    failSaves = false;
    await m.history.undoBlockList();

    expect(rootList()).toEqual([10, 1, 2, 3, 20]);
  });
});
