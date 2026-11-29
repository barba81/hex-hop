import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rootBlockId } from "@/config/constants";
import type * as AddColor from "@/features/block-list/actions/add-color";
import { listOrders } from "@/features/block-list/utils/block-order";
import { color, palette } from "@/test/block-fixtures";
import type { Backend, BlockList } from "@/test/block-list-harness";
import { loadBlockList, mockBackend, resetHarness } from "@/test/block-list-harness";
import type { ColorEntity } from "@/types/color";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

/** What `get_color_name_data` sends: a CSV of color names with a header row. */
const colorNames = "name,hex\nPure Blue,#0000ff\nPure Red,#ff0000\n";

let m: BlockList;
let actions: typeof AddColor;
let backend: Backend;

const rootList = () => m.blocks.useBlocksStore.getState().blockPaletteList[rootBlockId];
const block = (blockId: number) => m.blocks.useBlocksStore.getState().blocksById[blockId];

beforeEach(async () => {
  m = await loadBlockList();
  actions = await import("@/features/block-list/actions/add-color");

  let nextBlockId = 100;
  backend = mockBackend({
    get_color_name_data: () => colorNames,
    create_color: ({ color: request, parentPaletteId }) => ({
      ...(request as object),
      kind: "color",
      blockId: nextBlockId++,
      blockOrder: 1,
      parentPaletteId: parentPaletteId ?? undefined,
    }),
    apply_block_changes: () => null,
  });

  // Top level: color 1, palette "pal" (block 10, holding color 11), color 2.
  m.blocks.setAll([color(1), palette(10, "pal", [color(11, "pal")]), color(2)]);
});

afterEach(resetHarness);

describe("addColor", () => {
  it("creates the color with its rgb values, a fresh id and the nearest color name", async () => {
    await actions.addColor("#0000ff");

    const [{ color: request, parentPaletteId }] = backend.argsOf("create_color") as {
      color: Record<string, unknown>;
      parentPaletteId: string | null;
    }[];
    expect(request).toMatchObject({ r: 0, g: 0, b: 1, name: "Pure Blue" });
    expect(request.id).toEqual(expect.any(String));
    expect(parentPaletteId).toBeNull();
  });

  it("puts the new color at the top of the top level list", async () => {
    await actions.addColor("#0000ff");

    expect(rootList()).toEqual([100, 1, 10, 2]);
    expect(block(100)).toMatchObject({ kind: "color", name: "Pure Blue" });
  });

  it.each([
    ["a comma separated rgb()", "rgb(255, 0, 0)"],
    ["a color name", "red"],
    // Modern CSS (Color 4) separates channels with spaces; culori parses these.
    ["a space separated rgb()", "rgb(255 0 0)"],
    ["a space separated hsl()", "hsl(0 100% 50%)"],
  ])("accepts %s, not only hex", async (_case, input) => {
    await actions.addColor(input);

    const requests = backend.argsOf("create_color").map((args) => args.color);
    expect(requests).toEqual([expect.objectContaining({ r: 1, g: 0, b: 0, name: "Pure Red" })]);
  });

  it("sends the alpha when the color has one", async () => {
    await actions.addColor("#0000ff80");

    const request = backend.argsOf("create_color")[0].color as ColorEntity;
    expect(request.alpha).toBeCloseTo(0.5, 2);
  });

  it("adds the color to the top of a palette when given one", async () => {
    await actions.addColor("#0000ff", "pal");

    expect(backend.argsOf("create_color")[0].parentPaletteId).toBe("pal");
    expect(m.blocks.useBlocksStore.getState().blockPaletteList.pal).toEqual([100, 11]);
    expect(block(100)).toMatchObject({ parentPaletteId: "pal" });
  });

  it("gives every color its own id", async () => {
    await actions.addColor("#0000ff");
    await actions.addColor("#0000ff");

    const [first, second] = backend.argsOf("create_color").map((args) => (args.color as ColorEntity).id);
    expect(first).not.toBe(second);
  });

  it("does not call the backend for a string that is not a color", async () => {
    await actions.addColor("not a color");

    expect(backend.calls).toEqual([]);
    expect(rootList()).toEqual([1, 10, 2]);
  });

  describe("undo and redo", () => {
    // covers: AC-6 (add a color, undo and redo it), AC-7
    it("undo soft deletes the new color and takes it off the screen", async () => {
      await actions.addColor("#0000ff");

      await m.history.undoBlockList();

      expect(backend.argsOf("apply_block_changes")).toEqual([{ changes: { softDelete: [100] } }]);
      expect(block(100)).toBeUndefined();
      expect(rootList()).toEqual([1, 10, 2]);
    });

    it("redo restores the same block at the top, without creating a new one", async () => {
      await actions.addColor("#0000ff");
      await m.history.undoBlockList();

      await m.history.redoBlockList();

      expect(rootList()).toEqual([100, 1, 10, 2]);
      expect(backend.argsOf("create_color")).toHaveLength(1);
      expect(backend.argsOf("apply_block_changes")[1]).toEqual({
        changes: { restore: [100], orders: listOrders([100, 1, 10, 2]) },
      });
    });
  });

  describe("when the backend fails", () => {
    // covers: AC-8 (store untouched, toast names the action, no undo step)
    it("leaves the list as it was, shows a toast and adds no undo step", async () => {
      backend.fail("create_color");

      await actions.addColor("#0000ff");
      await m.history.undoBlockList();

      expect(rootList()).toEqual([1, 10, 2]);
      expect(m.toast.error).toHaveBeenCalledWith("Couldn't add the color. Try again.");
      expect(backend.argsOf("apply_block_changes")).toEqual([]);
    });
  });
});
