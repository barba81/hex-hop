import { toast } from "sonner";
import { create } from "zustand";
import type { SerialQueue } from "@/lib/serial-queue";

/** One undo step. `undo` and `redo` call the backend and then update the stores. */
export type Command = {
  label: string;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
};

export type CommandStore = {
  undoStack: Command[];
  redoStack: Command[];
  /** Adds a step and clears the redo list. Call it from inside a queued action, after the backend call succeeded. */
  push: (command: Command) => void;
  /** Queues an undo of the newest step. Resolves once it ran (or failed and showed a toast). */
  undo: () => Promise<void>;
  /** Queues a redo of the newest undone step. Resolves once it ran (or failed and showed a toast). */
  redo: () => Promise<void>;
  clear: () => void;
};

export type CommandStoreOptions = {
  maxHistory: number;
  /** The screen's write queue, so undo and redo wait for pending writes and never overlap them. */
  queue: SerialQueue;
};

export const createCommandStore = ({ maxHistory, queue }: CommandStoreOptions) =>
  create<CommandStore>((set, get) => ({
    undoStack: [],
    redoStack: [],

    push: (command) => {
      set((state) => ({
        undoStack: [...state.undoStack, command].slice(-maxHistory),
        redoStack: [],
      }));
    },

    // The step is read inside the task, so an undo queued behind a write undoes that write.
    // It leaves its list only after the backend call succeeded; on failure it stays for a retry.
    undo: () =>
      queue.run(async () => {
        const command = get().undoStack[get().undoStack.length - 1] as Command | undefined;
        if (!command) return;

        try {
          await command.undo();
        } catch (error) {
          console.error(`Undo failed: ${command.label}`, error);
          toast.error("Couldn't undo. Try again.");
          return;
        }

        set((state) => ({
          undoStack: state.undoStack.slice(0, -1),
          redoStack: [...state.redoStack, command],
        }));
      }),

    redo: () =>
      queue.run(async () => {
        const command = get().redoStack[get().redoStack.length - 1] as Command | undefined;
        if (!command) return;

        try {
          await command.redo();
        } catch (error) {
          console.error(`Redo failed: ${command.label}`, error);
          toast.error("Couldn't redo. Try again.");
          return;
        }

        set((state) => ({
          undoStack: [...state.undoStack, command].slice(-maxHistory),
          redoStack: state.redoStack.slice(0, -1),
        }));
      }),

    clear: () => set({ undoStack: [], redoStack: [] }),
  }));

export type CommandStoreHook = ReturnType<typeof createCommandStore>;
