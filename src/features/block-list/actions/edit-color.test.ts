import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as EditColor from "@/features/block-list/actions/edit-color";
import type { ColorValues } from "@/features/block-list/actions/edit-color";
import type * as MoveBlock from "@/features/block-list/actions/move-block";
import { color, palette } from "@/test/block-fixtures";
import type { Backend, BlockList } from "@/test/block-list-harness";
import { loadBlockList, mockBackend, resetHarness } from "@/test/block-list-harness";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

let m: BlockList;
let edit: typeof EditColor;
let moves: typeof MoveBlock;
let backend: Backend;

/** The values color 1 has when the test starts (see `color` in block-fixtures). */
const opening: ColorValues = { r: 0.5, g: 0.25, b: 1, alpha: undefined, name: "Color 1" };
const red: ColorValues = { r: 1, g: 0, b: 0, alpha: undefined, name: "Red" };
const green: ColorValues = { r: 0, g: 1, b: 0, alpha: 0.5, name: "Green" };

const color1 = () => m.blocks.useBlocksStore.getState().blocksById[1];
/** Just the fields an edit session changes, so a missing `alpha` key and `alpha: undefined` compare equal. */
const valuesOf = (block: unknown): ColorValues => {
  const { r, g, b, alpha, name } = block as ColorValues;
  return { r, g, b, alpha, name };
};
/** The values of each `update_color` save, in order. */
const savedValues = () => backend.argsOf("update_color").map(({ color: saved }) => valuesOf(saved));

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  m = await loadBlockList();
  edit = await import("@/features/block-list/actions/edit-color");
  moves = await import("@/features/block-list/actions/move-block");

  backend = mockBackend({
    update_color: ({ color: saved }) => saved,
    apply_block_changes: () => null,
  });

  // Top level: color 1, color 2, palette "pal" (block 10, holding color 11).
  m.blocks.setAll([color(1), color(2), palette(10, "pal", [color(11, "pal")])]);
});

afterEach(() => {
  vi.useRealTimers();
  resetHarness();
});

describe("startEdit", () => {
  it("opens the editor for the block", () => {
    edit.startEdit(1);

    expect(m.ui.getEditedBlockId()).toBe(1);
  });

  it("opens the editor for a palette too", () => {
    edit.startEdit(10);

    expect(m.ui.getEditedBlockId()).toBe(10);
  });

  it("does nothing for a block that is not in the store", () => {
    edit.startEdit(999);

    expect(m.ui.getEditedBlockId()).toBeNull();
  });
});

describe("changeEditedColor", () => {
  it("saves 300 ms after the last change, not before", async () => {
    edit.startEdit(1);

    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(299);
    expect(backend.argsOf("update_color")).toEqual([]);

    await vi.advanceTimersByTimeAsync(1);
    await m.settle();
    expect(savedValues()).toEqual([red]);
  });

  it("saves only the last of several quick changes", async () => {
    edit.startEdit(1);

    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(200);
    edit.changeEditedColor(green);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(savedValues()).toEqual([green]);
  });

  it("sends the color's id and block id with the values", async () => {
    edit.startEdit(1);

    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(backend.argsOf("update_color")[0].color).toMatchObject({ id: "color-1", blockId: 1 });
  });

  it("shows the saved values on screen", async () => {
    edit.startEdit(1);

    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(valuesOf(color1())).toEqual(red);
  });

  it("does nothing when no color editor is open", async () => {
    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(backend.calls).toEqual([]);
  });

  it("does not save when the values are back to the opening values", async () => {
    edit.startEdit(1);

    edit.changeEditedColor(opening);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(backend.calls).toEqual([]);
  });
});

describe("finishColorEdit", () => {
  it("saves right away without waiting for the delay, and closes the editor", async () => {
    edit.startEdit(1);

    await edit.finishColorEdit(red);

    expect(savedValues()).toEqual([red]);
    expect(m.ui.getEditedBlockId()).toBeNull();
  });

  // covers: AC-7 (one color edit session is one undo step; verify.md step 5)
  it("makes the whole session one undo step, back to the values the editor opened with", async () => {
    edit.startEdit(1);
    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(300);
    edit.changeEditedColor(green);
    await vi.advanceTimersByTimeAsync(300);
    await edit.finishColorEdit();

    await m.history.undoBlockList();

    expect(valuesOf(color1())).toEqual(opening);
    expect(savedValues().slice(-1)).toEqual([opening]);
  });

  it("redo puts back the values the session ended with", async () => {
    edit.startEdit(1);
    await edit.finishColorEdit(red);
    await m.history.undoBlockList();

    await m.history.redoBlockList();

    expect(valuesOf(color1())).toEqual(red);
  });

  it("adds no undo step when nothing changed", async () => {
    edit.startEdit(1);
    await edit.finishColorEdit();

    await m.history.undoBlockList();

    expect(backend.calls).toEqual([]);
  });

  // covers: AC-7 (verify.md: edit a color, move it, undo once, only the move is undone)
  it("keeps the edit when a later move is undone", async () => {
    edit.startEdit(1);
    await edit.finishColorEdit(red);
    await moves.reorderBlock(1, { after: 2 });

    await m.history.undoBlockList();

    expect(m.blocks.useBlocksStore.getState().blockPaletteList["-1"]).toEqual([1, 2, 10]);
    expect(valuesOf(color1())).toEqual(red);
  });
});

describe("cancelColorEdit", () => {
  // covers: AC-7 (verify.md: change R, cancel, old values and no new undo step)
  it("puts the opening values back, saves them, and adds no undo step", async () => {
    edit.startEdit(1);
    edit.changeEditedColor(red);
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    await edit.cancelColorEdit();
    await m.history.undoBlockList();

    expect(valuesOf(color1())).toEqual(opening);
    expect(savedValues()).toEqual([red, opening]);
    expect(m.ui.getEditedBlockId()).toBeNull();
  });

  it("drops a change still waiting for the delay without saving anything", async () => {
    edit.startEdit(1);
    edit.changeEditedColor(red);

    await edit.cancelColorEdit();
    await vi.advanceTimersByTimeAsync(300);
    await m.settle();

    expect(backend.calls).toEqual([]);
    expect(valuesOf(color1())).toEqual(opening);
  });
});

describe("switching editors", () => {
  it("opening another block ends the first session and keeps its change as an undo step", async () => {
    edit.startEdit(1);
    edit.changeEditedColor(red);

    edit.startEdit(2);
    await m.settle();

    expect(m.ui.getEditedBlockId()).toBe(2);
    expect(valuesOf(color1())).toEqual(red);

    await m.history.undoBlockList();
    expect(valuesOf(color1())).toEqual(opening);
  });

  it("closeEditor ends the session and closes any editor", async () => {
    edit.startEdit(1);
    edit.changeEditedColor(red);

    await edit.closeEditor();

    expect(m.ui.getEditedBlockId()).toBeNull();
    expect(valuesOf(color1())).toEqual(red);
  });
});

describe("when the backend fails", () => {
  // covers: AC-8
  it("keeps the old values on screen, shows a toast and adds no undo step", async () => {
    backend.fail("update_color");
    edit.startEdit(1);

    await edit.finishColorEdit(red);
    backend.recover("update_color");
    await m.history.undoBlockList();

    expect(valuesOf(color1())).toEqual(opening);
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't change the color. Try again.");
    expect(backend.calls).toEqual([]);
  });
});
