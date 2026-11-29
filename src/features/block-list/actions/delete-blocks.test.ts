import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rootBlockId } from "@/config/constants";
import type * as DeleteBlocks from "@/features/block-list/actions/delete-blocks";
import type * as EditColor from "@/features/block-list/actions/edit-color";
import { listOrders } from "@/features/block-list/utils/block-order";
import { color, palette } from "@/test/block-fixtures";
import type { Backend, BlockList } from "@/test/block-list-harness";
import { loadBlockList, mockBackend, resetHarness } from "@/test/block-list-harness";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

let m: BlockList;
let actions: typeof DeleteBlocks;
let edit: typeof EditColor;
let backend: Backend;

const storeState = () => m.blocks.useBlocksStore.getState();
const rootList = () => storeState().blockPaletteList[rootBlockId];
const blockMaps = () => structuredClone({ blocksById: storeState().blocksById, blockPaletteList: storeState().blockPaletteList });

/** Every block id the store holds, palette children included. */
const allBlockIds = () => Object.keys(storeState().blocksById).map(Number);

beforeEach(async () => {
  m = await loadBlockList();
  actions = await import("@/features/block-list/actions/delete-blocks");
  edit = await import("@/features/block-list/actions/edit-color");

  backend = mockBackend({
    apply_block_changes: () => null,
    // The real command soft deletes every block and returns the ids, palette children included.
    soft_delete_clipboard: () => allBlockIds(),
    update_color: ({ color: saved }) => saved,
  });

  // Top level: color 1, palette "pal" (block 10, holding colors 11 and 12), color 2.
  m.blocks.setAll([color(1), palette(10, "pal", [color(11, "pal"), color(12, "pal")]), color(2)]);
});

afterEach(resetHarness);

describe("deleteBlocks", () => {
  it("soft deletes the color and takes it off the screen", async () => {
    await actions.deleteBlocks([2]);

    expect(backend.argsOf("apply_block_changes")).toEqual([{ changes: { softDelete: [2] } }]);
    expect(storeState().blocksById[2]).toBeUndefined();
    expect(rootList()).toEqual([1, 10]);
  });

  it("sends a palette's colors along with it, since the backend has no cascade", async () => {
    await actions.deleteBlocks([10]);

    expect(backend.argsOf("apply_block_changes")).toEqual([{ changes: { softDelete: [10, 11, 12] } }]);
    expect(storeState().blocksById[11]).toBeUndefined();
    expect(storeState().blockPaletteList.pal).toBeUndefined();
  });

  it("deletes a color inside a palette and leaves the palette's other colors", async () => {
    await actions.deleteBlocks([11]);

    expect(storeState().blockPaletteList.pal).toEqual([12]);
  });

  it("does not call the backend for ids that are not in the store", async () => {
    await actions.deleteBlocks([999]);

    expect(backend.calls).toEqual([]);
  });

  describe("undo and redo", () => {
    // covers: AC-6 (delete a block, undo it), AC-7
    it("undo restores a deleted palette and its colors in the same order", async () => {
      const before = blockMaps();
      await actions.deleteBlocks([10]);

      await m.history.undoBlockList();

      expect(blockMaps()).toEqual(before);
      expect(backend.argsOf("apply_block_changes")[1]).toEqual({
        changes: { restore: [10, 11, 12], orders: [...listOrders([1, 10, 2]), ...listOrders([11, 12])] },
      });
    });

    it("redo deletes the same blocks again", async () => {
      await actions.deleteBlocks([10]);
      await m.history.undoBlockList();

      await m.history.redoBlockList();

      expect(backend.argsOf("apply_block_changes")[2]).toEqual({ changes: { softDelete: [10, 11, 12] } });
      expect(rootList()).toEqual([1, 2]);
    });

    it("can undo again after a redo, putting everything back", async () => {
      const before = blockMaps();
      await actions.deleteBlocks([1, 10]);
      await m.history.undoBlockList();
      await m.history.redoBlockList();

      await m.history.undoBlockList();

      expect(blockMaps()).toEqual(before);
    });
  });

  // covers: AC-8
  it("leaves every block on screen and shows a toast when the backend fails", async () => {
    const before = blockMaps();
    backend.fail("apply_block_changes");

    await actions.deleteBlocks([10]);

    expect(blockMaps()).toEqual(before);
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't delete. Try again.");
  });

  describe("with the editor open", () => {
    it("closes the editor when the edited block is deleted", async () => {
      edit.startEdit(2);

      await actions.deleteBlocks([2]);

      expect(m.ui.getEditedBlockId()).toBeNull();
    });

    it("closes the editor when the edited color sits in a deleted palette", async () => {
      edit.startEdit(11);

      await actions.deleteBlocks([10]);

      expect(m.ui.getEditedBlockId()).toBeNull();
    });

    it("keeps the editor open when another block is deleted", async () => {
      edit.startEdit(1);

      await actions.deleteBlocks([2]);

      expect(m.ui.getEditedBlockId()).toBe(1);
    });

    // covers: AC-7 (verify.md: delete a palette while editing a color inside it)
    it("saves the color edit as its own step before the delete, so two undos revert both", async () => {
      edit.startEdit(11);
      edit.changeEditedColor({ r: 1, g: 0, b: 0, alpha: undefined, name: "Red" });

      await actions.deleteBlocks([10]);
      expect(backend.argsOf("update_color")).toHaveLength(1);

      await m.history.undoBlockList();
      expect(storeState().blocksById[10]).toBeDefined();
      expect(storeState().blocksById[11]).toMatchObject({ r: 1, name: "Red" });

      await m.history.undoBlockList();
      expect(storeState().blocksById[11]).toMatchObject({ r: 0.5, g: 0.25, b: 1, name: "Color 11" });
    });
  });
});

describe("clearClipboard", () => {
  // covers: AC-6 (clear the clipboard, undo it), AC-7
  it("takes every block off the screen and undo brings them all back in order", async () => {
    const before = blockMaps();

    await actions.clearClipboard();
    expect(rootList()).toEqual([]);
    expect(storeState().blocksById).toEqual({});

    await m.history.undoBlockList();
    expect(blockMaps()).toEqual(before);
  });

  it("adds no undo step when there was nothing to clear", async () => {
    m.blocks.setAll([]);

    await actions.clearClipboard();
    await m.history.undoBlockList();

    expect(backend.argsOf("apply_block_changes")).toEqual([]);
  });

  it("closes the editor first", async () => {
    edit.startEdit(1);

    await actions.clearClipboard();

    expect(m.ui.getEditedBlockId()).toBeNull();
  });

  // covers: AC-8
  it("leaves every block on screen and shows a toast when the backend fails", async () => {
    const before = blockMaps();
    backend.fail("soft_delete_clipboard");

    await actions.clearClipboard();

    expect(blockMaps()).toEqual(before);
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't clear the clipboard. Try again.");
  });
});
