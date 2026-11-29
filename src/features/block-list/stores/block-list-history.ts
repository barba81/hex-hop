import { toast } from "sonner";
import { maxHistory } from "@/config/constants";
import { createSerialQueue } from "@/lib/serial-queue";
import { setQueueBusy } from "@/stores/app-status-store";
import { createCommandStore } from "@/stores/history/command-store";

/** Every block list write, undo and redo runs through this queue, one at a time. */
const blockListQueue = createSerialQueue({
  onBusyChange: (busy) => setQueueBusy("block-list", busy),
});

const useBlockListHistory = createCommandStore({ maxHistory, queue: blockListQueue });

/**
 * Runs an undoable block list action in the queue. `task` reads the stores and builds its
 * backend payload inside the queue, so it starts from the last saved state. On failure the
 * stores stay untouched, the error is logged, and a toast names the action.
 */
export const runBlockListAction = (label: string, task: () => Promise<void>) =>
  blockListQueue.run(async () => {
    try {
      await task();
    } catch (error) {
      console.error(`Couldn't ${label}`, error);
      toast.error(`Couldn't ${label}. Try again.`);
    }
  });

/* ------------------------------ history ------------------------------ */

export const { push: pushBlockListStep, undo: undoBlockList, redo: redoBlockList } =
  useBlockListHistory.getState();

export const useCanUndo = () => useBlockListHistory((state) => state.undoStack.length > 0);

export const useCanRedo = () => useBlockListHistory((state) => state.redoStack.length > 0);
