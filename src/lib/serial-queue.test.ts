import { describe, expect, it, vi } from "vitest";
import { createSerialQueue } from "@/lib/serial-queue";

/** A promise you resolve or reject by hand, so a test controls when a task finishes. */
const deferred = <T = void>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe("createSerialQueue", () => {
  it("returns the task's result", async () => {
    const queue = createSerialQueue();

    await expect(queue.run(async () => 42)).resolves.toBe(42);
  });

  it("starts a task only after the one queued before it has finished", async () => {
    const queue = createSerialQueue();
    const order: string[] = [];
    const first = deferred();

    const a = queue.run(async () => {
      order.push("a start");
      await first.promise;
      order.push("a end");
    });
    const b = queue.run(async () => {
      order.push("b start");
    });

    // Let the microtasks run: b must still be waiting on a.
    await Promise.resolve();
    await Promise.resolve();
    expect(order).toEqual(["a start"]);

    first.resolve();
    await Promise.all([a, b]);
    expect(order).toEqual(["a start", "a end", "b start"]);
  });

  it("rejects only the failed task and still runs the tasks queued after it", async () => {
    const queue = createSerialQueue();
    const later = vi.fn(async () => "ran");

    const failing = queue.run(async () => {
      throw new Error("save failed");
    });
    const next = queue.run(later);

    await expect(failing).rejects.toThrow("save failed");
    await expect(next).resolves.toBe("ran");
    expect(later).toHaveBeenCalledOnce();
  });

  it("reports busy once when work starts and idle once when the last task settles", async () => {
    const onBusyChange = vi.fn();
    const queue = createSerialQueue({ onBusyChange });
    const gate = deferred();

    const a = queue.run(() => gate.promise);
    const b = queue.run(async () => {});

    expect(queue.isBusy()).toBe(true);
    expect(onBusyChange.mock.calls).toEqual([[true]]);

    gate.resolve();
    await Promise.all([a, b]);
    // The idle report runs in a `finally` after the task's own promise settles.
    await vi.waitFor(() => expect(onBusyChange.mock.calls).toEqual([[true], [false]]));
    expect(queue.isBusy()).toBe(false);
  });

  it("goes idle even when the last task failed", async () => {
    const onBusyChange = vi.fn();
    const queue = createSerialQueue({ onBusyChange });

    await queue.run(async () => Promise.reject(new Error("nope"))).catch(() => {});

    await vi.waitFor(() => expect(onBusyChange).toHaveBeenLastCalledWith(false));
    expect(queue.isBusy()).toBe(false);
  });

  it("is idle before anything is queued", () => {
    const queue = createSerialQueue();

    expect(queue.isBusy()).toBe(false);
  });
});
