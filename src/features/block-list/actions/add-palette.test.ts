import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rootBlockId } from "@/config/constants";
import type * as AddPalette from "@/features/block-list/actions/add-palette";
import { listOrders } from "@/features/block-list/utils/block-order";
import { color } from "@/test/block-fixtures";
import type { Backend, BlockList } from "@/test/block-list-harness";
import { loadBlockList, mockBackend, resetHarness } from "@/test/block-list-harness";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

let m: BlockList;
let actions: typeof AddPalette;
let backend: Backend;

const rootList = () => m.blocks.useBlocksStore.getState().blockPaletteList[rootBlockId];

beforeEach(async () => {
  m = await loadBlockList();
  actions = await import("@/features/block-list/actions/add-palette");

  backend = mockBackend({
    create_palette: ({ palette: request }) => {
      const { id, name } = request as { id: string; name: string };
      return { kind: "palette", id, name, blockId: 50, blockOrder: 3, blocks: [] };
    },
    apply_block_changes: () => null,
  });

  m.blocks.setAll([color(1), color(2)]);
});

afterEach(resetHarness);

describe("addPalette", () => {
  it("creates an empty palette named 'New palette' in the top level list", async () => {
    await actions.addPalette();

    const [{ palette: request, parentPaletteId }] = backend.argsOf("create_palette") as {
      palette: Record<string, unknown>;
      parentPaletteId: string | null;
    }[];
    expect(request).toMatchObject({ name: "New palette", blockIds: [], orders: [] });
    expect(request.id).toEqual(expect.any(String));
    expect(parentPaletteId).toBeNull();
  });

  it("puts the palette at the top with an empty child list", async () => {
    await actions.addPalette();

    expect(rootList()).toEqual([50, 1, 2]);
    const { blocksById, blockPaletteList } = m.blocks.useBlocksStore.getState();
    const id = (backend.argsOf("create_palette")[0].palette as { id: string }).id;
    expect(blocksById[50]).toMatchObject({ kind: "palette", id, name: "New palette", blocks: null });
    expect(blockPaletteList[id]).toEqual([]);
  });

  // covers: AC-6 (create a palette, undo and redo it), AC-7
  it("undo removes the palette and redo brings it back at the top", async () => {
    await actions.addPalette();

    await m.history.undoBlockList();
    expect(rootList()).toEqual([1, 2]);
    expect(backend.argsOf("apply_block_changes")[0]).toEqual({ changes: { softDelete: [50] } });

    await m.history.redoBlockList();
    expect(rootList()).toEqual([50, 1, 2]);
    expect(backend.argsOf("apply_block_changes")[1]).toEqual({
      changes: { restore: [50], orders: listOrders([50, 1, 2]) },
    });
  });

  // covers: AC-8
  it("leaves the list as it was and shows a toast when the backend fails", async () => {
    backend.fail("create_palette");

    await actions.addPalette();

    expect(rootList()).toEqual([1, 2]);
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't add the palette. Try again.");
  });
});
