import { colorApi } from "@/features/_deprecated/block-list/api/color-api";
import {
  pushBlockListStep,
  runBlockListAction,
} from "@/features/_deprecated/block-list/stores/block-list-history";
import { setEditBlock } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { updateBlock, useBlocksStore } from "@/stores/blocks-store";
import type { ColorEntity } from "@/types/color";

const label = "change the color";
const saveDelayMs = 300;

/** The color fields an edit session can change. */
export type ColorValues = Pick<ColorEntity, "r" | "g" | "b" | "alpha" | "name">;

type EditSession = {
  blockId: number;
  id: string;
  /** The values when the editor opened. Undo goes back to these. */
  opening: ColorValues;
  /** The values the backend last saved. Redo goes back to these. */
  saved: ColorValues;
  /** Changes waiting for the debounce. */
  pending: ColorValues | null;
  timer: ReturnType<typeof setTimeout> | undefined;
};

// Only one editor is open at a time, so one session is enough.
let session: EditSession | null = null;

const valuesOf = ({ r, g, b, alpha, name }: ColorEntity): ColorValues => ({ r, g, b, alpha, name });

const sameValues = (a: ColorValues, b: ColorValues) =>
  a.r === b.r && a.g === b.g && a.b === b.b && (a.alpha ?? 1) === (b.alpha ?? 1) && a.name === b.name;

const blockExists = (blockId: number) => blockId in useBlocksStore.getState().blocksById;

const saveValues = async (blockId: number, id: string, values: ColorValues) => {
  await colorApi.updateColor({ id, blockId, ...values });
  updateBlock(blockId, values);
};

/** Queues a save of the session's pending changes, if there are any. */
const flush = (current: EditSession) => {
  clearTimeout(current.timer);
  const values = current.pending;
  if (!values) return Promise.resolve();
  current.pending = null;

  return runBlockListAction(label, async () => {
    if (!blockExists(current.blockId) || sameValues(values, current.saved)) return;
    await saveValues(current.blockId, current.id, values);
    current.saved = values;
  });
};

/**
 * Ends the open color session, if any: sends the pending save, then pushes one undo step when
 * the color changed and the block still exists. Leaves `editedBlockId` alone.
 */
export const closeEditSession = () => {
  const current = session;
  if (!current) return Promise.resolve();
  session = null;

  void flush(current);
  return runBlockListAction(label, async () => {
    if (!blockExists(current.blockId) || sameValues(current.saved, current.opening)) return;

    const { blockId, id, opening, saved: closing } = current;
    pushBlockListStep({
      label,
      undo: () => saveValues(blockId, id, opening),
      redo: () => saveValues(blockId, id, closing),
    });
  });
};

/** Opens the editor for any block. A color also starts an edit session. Closes the open session first. */
export const startEdit = (blockId: number) => {
  void closeEditSession();

  const entity = useBlocksStore.getState().blocksById[blockId];
  if (!entity) return;

  if (entity.kind === "color") {
    const opening = valuesOf(entity);
    session = { blockId, id: entity.id, opening, saved: opening, pending: null, timer: undefined };
  }
  setEditBlock(blockId);
};

/** Call on every change in the color editor. Saves 300 ms after the last change. */
export const changeEditedColor = (values: ColorValues) => {
  const current = session;
  if (!current) return;

  clearTimeout(current.timer);
  current.pending = values;
  current.timer = setTimeout(() => void flush(current), saveDelayMs);
};

/** The editor's confirm button: keeps the changes and closes it. */
export const finishColorEdit = (values?: ColorValues) => {
  if (values) changeEditedColor(values);
  setEditBlock(null);
  return closeEditSession();
};

/** The editor's cancel button: puts the opening values back (no undo step) and closes it. */
export const cancelColorEdit = () => {
  const current = session;
  setEditBlock(null);
  if (!current) return Promise.resolve();
  session = null;
  clearTimeout(current.timer);
  current.pending = null;

  return runBlockListAction(label, async () => {
    if (!blockExists(current.blockId) || sameValues(current.saved, current.opening)) return;
    await saveValues(current.blockId, current.id, current.opening);
  });
};

/** Closes any editor (color or palette) without changing anything else. */
export const closeEditor = () => {
  setEditBlock(null);
  return closeEditSession();
};
