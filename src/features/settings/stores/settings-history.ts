import { toast } from "sonner";
import { maxHistory } from "@/config/constants";
import { createSerialQueue } from "@/lib/serial-queue";
import { setQueueBusy } from "@/stores/app-status-store";
import { createCommandStore } from "@/stores/history/command-store";

/** Every settings write, undo and redo runs through this queue, one at a time. */
const settingsQueue = createSerialQueue({
  onBusyChange: (busy) => setQueueBusy("settings", busy),
});

const useSettingsHistory = createCommandStore({ maxHistory, queue: settingsQueue });

/**
 * Runs a settings action in the queue. `task` reads the stores inside the queue, so it starts
 * from the last saved state. On failure the stores stay untouched, the error is logged, and a
 * toast names the action.
 */
export const runSettingsAction = (label: string, task: () => Promise<void>) =>
  settingsQueue.run(async () => {
    try {
      await task();
    } catch (error) {
      console.error(`Couldn't ${label}`, error);
      toast.error(`Couldn't ${label}. Try again.`);
    }
  });

/* ------------------------------ history ------------------------------ */

export const { push: pushSettingsStep, undo: undoSettings, redo: redoSettings } =
  useSettingsHistory.getState();

export const useCanUndoSettings = () => useSettingsHistory((state) => state.undoStack.length > 0);

export const useCanRedoSettings = () => useSettingsHistory((state) => state.redoStack.length > 0);
