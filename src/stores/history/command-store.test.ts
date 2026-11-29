import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSerialQueue } from "@/lib/serial-queue";
import type { Command } from "@/stores/history/command-store";
import { createCommandStore } from "@/stores/history/command-store";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const step = (label: string, overrides: Partial<Command> = {}): Command => ({
  label,
  undo: vi.fn(async () => {}),
  redo: vi.fn(async () => {}),
  ...overrides,
});

const labels = (commands: Command[]) => commands.map((command) => command.label);

const setup = (maxHistory = 50) => {
  const queue = createSerialQueue();
  const store = createCommandStore({ maxHistory, queue });
  return { queue, store, history: () => store.getState() };
};

describe("createCommandStore", () => {
  beforeEach(() => {
    // Failed undo and redo log on purpose; keep the test output clean.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(toast.error).mockClear();
  });

  describe("push", () => {
    it("adds the step to the undo list and clears the redo list", async () => {
      const { history } = setup();
      history().push(step("a"));
      await history().undo();

      history().push(step("b"));

      expect(labels(history().undoStack)).toEqual(["b"]);
      expect(history().redoStack).toEqual([]);
    });

    it("drops the oldest steps once the list passes maxHistory", () => {
      const { history } = setup(2);

      history().push(step("a"));
      history().push(step("b"));
      history().push(step("c"));

      expect(labels(history().undoStack)).toEqual(["b", "c"]);
    });
  });

  describe("undo", () => {
    it("runs the newest step's undo and moves it to the redo list", async () => {
      const { history } = setup();
      const a = step("a");
      const b = step("b");
      history().push(a);
      history().push(b);

      await history().undo();

      expect(b.undo).toHaveBeenCalledOnce();
      expect(a.undo).not.toHaveBeenCalled();
      expect(labels(history().undoStack)).toEqual(["a"]);
      expect(labels(history().redoStack)).toEqual(["b"]);
    });

    it("does nothing when there is nothing to undo", async () => {
      const { history } = setup();

      await history().undo();

      expect(history().undoStack).toEqual([]);
      expect(history().redoStack).toEqual([]);
    });

    // covers: AC-8 (a failed undo stays on its list so you can try again)
    it("keeps the step on the undo list and shows a toast when undo fails", async () => {
      const { history } = setup();
      const broken = step("move the block", {
        undo: vi.fn(async () => {
          throw new Error("backend down");
        }),
      });
      history().push(broken);

      await history().undo();

      expect(labels(history().undoStack)).toEqual(["move the block"]);
      expect(history().redoStack).toEqual([]);
      expect(toast.error).toHaveBeenCalledWith("Couldn't undo. Try again.");
      expect(console.error).toHaveBeenCalled();
    });

    it("can retry a failed undo once the backend works again", async () => {
      const { history } = setup();
      const undo = vi.fn().mockRejectedValueOnce(new Error("backend down")).mockResolvedValue(undefined);
      history().push(step("a", { undo }));

      await history().undo();
      await history().undo();

      expect(undo).toHaveBeenCalledTimes(2);
      expect(history().undoStack).toEqual([]);
      expect(labels(history().redoStack)).toEqual(["a"]);
    });

    // covers: AC-12 (undo never overlaps a pending write)
    it("waits for writes already in the queue before it runs", async () => {
      const { queue, history } = setup();
      const order: string[] = [];
      history().push(step("a", { undo: async () => void order.push("undo a") }));

      const write = queue.run(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        order.push("write");
      });
      const undo = history().undo();
      await Promise.all([write, undo]);

      expect(order).toEqual(["write", "undo a"]);
    });

    it("undoes the step a queued write pushed, not the one that was newest when undo was called", async () => {
      const { queue, history } = setup();
      const older = step("older");
      const newer = step("newer");
      history().push(older);

      const write = queue.run(async () => history().push(newer));
      const undo = history().undo();
      await Promise.all([write, undo]);

      expect(newer.undo).toHaveBeenCalledOnce();
      expect(older.undo).not.toHaveBeenCalled();
    });
  });

  describe("redo", () => {
    it("runs the newest undone step's redo and moves it back to the undo list", async () => {
      const { history } = setup();
      const a = step("a");
      history().push(a);
      await history().undo();

      await history().redo();

      expect(a.redo).toHaveBeenCalledOnce();
      expect(labels(history().undoStack)).toEqual(["a"]);
      expect(history().redoStack).toEqual([]);
    });

    it("does nothing when there is nothing to redo", async () => {
      const { history } = setup();
      history().push(step("a"));

      await history().redo();

      expect(labels(history().undoStack)).toEqual(["a"]);
    });

    // covers: AC-8 (a failed redo stays on its list so you can try again)
    it("keeps the step on the redo list and shows a toast when redo fails", async () => {
      const { history } = setup();
      history().push(
        step("a", {
          redo: vi.fn(async () => {
            throw new Error("backend down");
          }),
        }),
      );
      await history().undo();

      await history().redo();

      expect(history().undoStack).toEqual([]);
      expect(labels(history().redoStack)).toEqual(["a"]);
      expect(toast.error).toHaveBeenCalledWith("Couldn't redo. Try again.");
    });
  });

  describe("clear", () => {
    it("empties both lists", async () => {
      const { history } = setup();
      history().push(step("a"));
      history().push(step("b"));
      await history().undo();

      history().clear();

      expect(history().undoStack).toEqual([]);
      expect(history().redoStack).toEqual([]);
    });
  });
});
