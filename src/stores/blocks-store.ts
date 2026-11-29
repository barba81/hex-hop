import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { useShallow } from "zustand/react/shallow";
import { gradientsEnabled, rootBlockId } from "@/config/constants";
import type { BlockEntity } from "@/types/block";

export type LoadStatus = "loading" | "ready" | "error";

type BlocksState = {
  /** Every block, keyed by `blockId`. Palettes keep `blocks: null`; their children live in `blockPaletteList`. */
  blocksById: Record<number, BlockEntity>;
  /** Child `blockId`s, newest first. Key is a palette `id`, or `rootBlockId` for the top list. */
  blockPaletteList: Record<string, number[]>;
  loadStatus: LoadStatus;
};

export type BlocksSnapshot = {
  /** The removed blocks, including the children of any removed palette. */
  entities: BlockEntity[];
  /** Where each removed block sat. Children of a removed palette are covered by `childLists` instead. */
  positions: { blockId: number; parentKey: string; index: number }[];
  /** The child list of each removed palette, keyed by palette `id`. */
  childLists: Record<string, number[]>;
};

export const useBlocksStore = create<BlocksState>()(
  immer(() => ({
    blocksById: {},
    blockPaletteList: { [rootBlockId]: [] },
    loadStatus: "loading" as LoadStatus,
  })),
);

const emptyIds: number[] = [];

// Colors and gradients carry their parent palette id, so keep it in step with the list they sit in.
const setParent = (entity: BlockEntity, parentKey: string) => {
  const parentId = parentKey === rootBlockId ? null : parentKey;
  if (entity.kind === "color") entity.parentPaletteId = parentId ?? undefined;
  if (entity.kind === "gradient") entity.parentPaletteId = parentId;
};

const findParentKey = (state: BlocksState, blockId: number): string | undefined =>
  Object.keys(state.blockPaletteList).find((key) => state.blockPaletteList[key].includes(blockId));

/* ------------------------------ actions ------------------------------ */
// Plain and synchronous. Feature actions call the backend first, then these.

/** Flattens the `load_state` tree into `blocksById` and `blockPaletteList`, and marks the store ready. */
export const setAll = (blocks: BlockEntity[]) =>
  useBlocksStore.setState((state) => {
    state.blocksById = {};
    state.blockPaletteList = { [rootBlockId]: blocks.map((block) => block.blockId) };

    for (const block of blocks) {
      if (block.kind === "palette") {
        const children = block.blocks ?? [];
        state.blocksById[block.blockId] = { ...block, blocks: null };
        state.blockPaletteList[block.id] = children.map((child) => child.blockId);
        for (const child of children) state.blocksById[child.blockId] = child;
      } else {
        state.blocksById[block.blockId] = block;
      }
    }

    state.loadStatus = "ready";
  });

export const setLoadStatus = (status: LoadStatus) =>
  useBlocksStore.setState((state) => {
    state.loadStatus = status;
  });

/** Adds the entity and puts its `blockId` at `index` in `parentKey`'s list. A palette also gets an empty list. */
export const insertBlock = (entity: BlockEntity, parentKey: string, index: number) =>
  useBlocksStore.setState((state) => {
    const stored = entity.kind === "palette" ? { ...entity, blocks: null } : { ...entity };
    setParent(stored, parentKey);
    state.blocksById[entity.blockId] = stored;

    const list = (state.blockPaletteList[parentKey] ??= []);
    list.splice(index, 0, entity.blockId);

    if (entity.kind === "palette") state.blockPaletteList[entity.id] ??= [];
  });

/** Merges fields into an existing block. Does nothing when the block is gone. */
export const updateBlock = (blockId: number, patch: Partial<BlockEntity>) =>
  useBlocksStore.setState((state) => {
    const entity = state.blocksById[blockId];
    if (entity) Object.assign(entity, patch);
  });

/** Takes the block out of its current list and puts it at `toIndex` in `toParentKey`'s list. */
export const moveBlock = (blockId: number, toParentKey: string, toIndex: number) =>
  useBlocksStore.setState((state) => {
    const entity = state.blocksById[blockId];
    if (!entity) return;

    const fromKey = findParentKey(state, blockId);
    if (fromKey !== undefined) {
      const fromList = state.blockPaletteList[fromKey];
      fromList.splice(fromList.indexOf(blockId), 1);
    }

    const toList = (state.blockPaletteList[toParentKey] ??= []);
    toList.splice(toIndex, 0, blockId);
    setParent(entity, toParentKey);
  });

/** Removes the blocks and their list positions. A palette takes its children with it. Returns what `restoreBlocks` needs. */
export const removeBlocks = (blockIds: number[]): BlocksSnapshot => {
  const state = useBlocksStore.getState();
  const removed = new Set<number>();
  const snapshot: BlocksSnapshot = { entities: [], positions: [], childLists: {} };

  for (const blockId of blockIds) {
    const entity = state.blocksById[blockId];
    if (!entity || removed.has(blockId)) continue;
    removed.add(blockId);
    snapshot.entities.push(entity);

    if (entity.kind === "palette") {
      const children = state.blockPaletteList[entity.id] ?? emptyIds;
      snapshot.childLists[entity.id] = [...children];
      for (const childId of children) {
        const child = state.blocksById[childId];
        if (child && !removed.has(childId)) {
          removed.add(childId);
          snapshot.entities.push(child);
        }
      }
    }
  }

  // Record positions before anything moves, skipping blocks that ride along inside a removed palette.
  for (const entity of snapshot.entities) {
    const parentKey = findParentKey(state, entity.blockId);
    if (parentKey === undefined || parentKey in snapshot.childLists) continue;
    const index = state.blockPaletteList[parentKey].indexOf(entity.blockId);
    snapshot.positions.push({ blockId: entity.blockId, parentKey, index });
  }

  useBlocksStore.setState((draft) => {
    for (const { blockId, parentKey } of snapshot.positions) {
      const list = draft.blockPaletteList[parentKey];
      list.splice(list.indexOf(blockId), 1);
    }
    for (const paletteId of Object.keys(snapshot.childLists)) delete draft.blockPaletteList[paletteId];
    for (const entity of snapshot.entities) delete draft.blocksById[entity.blockId];
  });

  return snapshot;
};

/** Puts a snapshot from `removeBlocks` back exactly where it was. */
export const restoreBlocks = (snapshot: BlocksSnapshot) =>
  useBlocksStore.setState((state) => {
    for (const entity of snapshot.entities) state.blocksById[entity.blockId] = entity;
    for (const [paletteId, children] of Object.entries(snapshot.childLists)) {
      state.blockPaletteList[paletteId] = [...children];
    }

    // Lowest index first, so each block lands at the index it had before the removal.
    const positions = [...snapshot.positions].sort((a, b) => a.index - b.index);
    for (const { blockId, parentKey, index } of positions) {
      const list = (state.blockPaletteList[parentKey] ??= []);
      list.splice(Math.min(index, list.length), 0, blockId);
    }
  });

/* ------------------------------ selector hooks ------------------------------ */

export const useBlock = (blockId: number) => useBlocksStore((state) => state.blocksById[blockId]);

/** The ids shown in `parentKey`'s list. While gradients are hidden, gradient blocks are left out (they stay in the store). */
export const useChildBlockIds = (parentKey: string) =>
  useBlocksStore(
    useShallow((state) => {
      const ids = state.blockPaletteList[parentKey] ?? emptyIds;
      return gradientsEnabled ? ids : ids.filter((id) => state.blocksById[id]?.kind !== "gradient");
    }),
  );

export const useRootBlockIds = () => useChildBlockIds(rootBlockId);

export const useBlocksLoadStatus = () => useBlocksStore((state) => state.loadStatus);
