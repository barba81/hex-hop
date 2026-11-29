import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as RenamePalette from "@/features/block-list/actions/rename-palette";
import { color, palette } from "@/test/block-fixtures";
import type { Backend, BlockList } from "@/test/block-list-harness";
import { loadBlockList, mockBackend, resetHarness } from "@/test/block-list-harness";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

let m: BlockList;
let actions: typeof RenamePalette;
let backend: Backend;

const paletteName = () => m.blocks.useBlocksStore.getState().blocksById[10]?.name;

beforeEach(async () => {
  m = await loadBlockList();
  actions = await import("@/features/block-list/actions/rename-palette");

  backend = mockBackend({
    update_palette_summary: ({ paletteUpdate }) => {
      const { id, blockId, name } = paletteUpdate as { id: string; blockId: number; name: string };
      return { kind: "palette", id, blockId, blockOrder: 1, name };
    },
  });

  // Palette "pal" (block 10) is named "Palette pal".
  m.blocks.setAll([palette(10, "pal", [color(11, "pal")]), color(1)]);
});

afterEach(resetHarness);

describe("renamePalette", () => {
  it("saves the new name with the palette's id and block id, then shows it", async () => {
    await actions.renamePalette("pal", "Ocean");

    expect(backend.argsOf("update_palette_summary")).toEqual([
      { paletteUpdate: { id: "pal", blockId: 10, name: "Ocean" } },
    ]);
    expect(paletteName()).toBe("Ocean");
  });

  it("trims spaces around the name", async () => {
    await actions.renamePalette("pal", "  Ocean  ");

    expect(paletteName()).toBe("Ocean");
  });

  it.each([
    ["an empty name", ""],
    ["a name of only spaces", "   "],
    ["the same name", "Palette pal"],
    ["the same name with spaces around it", " Palette pal "],
  ])("does nothing for %s", async (_case, name) => {
    await actions.renamePalette("pal", name);

    expect(backend.calls).toEqual([]);
    expect(paletteName()).toBe("Palette pal");
  });

  it("does nothing for a palette that is not in the store", async () => {
    await actions.renamePalette("gone", "Ocean");

    expect(backend.calls).toEqual([]);
  });

  // covers: AC-6 (rename a palette, undo and redo it), AC-7
  it("undo puts the old name back and redo the new one, saving each", async () => {
    await actions.renamePalette("pal", "Ocean");

    await m.history.undoBlockList();
    expect(paletteName()).toBe("Palette pal");

    await m.history.redoBlockList();
    expect(paletteName()).toBe("Ocean");
    expect(backend.argsOf("update_palette_summary").map((args) => (args.paletteUpdate as { name: string }).name)).toEqual(
      ["Ocean", "Palette pal", "Ocean"],
    );
  });

  // covers: AC-8
  it("keeps the old name and shows a toast when the backend fails", async () => {
    backend.fail("update_palette_summary");

    await actions.renamePalette("pal", "Ocean");

    expect(paletteName()).toBe("Palette pal");
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't rename the palette. Try again.");
  });

  it("adds no undo step when the rename failed", async () => {
    backend.fail("update_palette_summary");
    await actions.renamePalette("pal", "Ocean");
    backend.recover("update_palette_summary");

    await m.history.undoBlockList();

    expect(backend.calls).toEqual([]);
  });
});
