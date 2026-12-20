export type SerialQueue = {
  /** Runs `task` after every task queued before it has settled, and returns its result. */
  run: <T>(task: () => Promise<T>) => Promise<T>;
  /** True while any task is waiting or running. */
  isBusy: () => boolean;
};

export type SerialQueueOptions = {
  /** Called with `true` when the queue goes from empty to busy, and `false` when it empties again. */
  onBusyChange?: (busy: boolean) => void;
};

/**
 * One write queue per screen: each task starts only after the previous one
 * has finished, so it always reads the last saved state. A failed task does
 * not block the tasks queued after it.
 */
export const createSerialQueue = ({ onBusyChange }: SerialQueueOptions = {}): SerialQueue => {
  let tail: Promise<unknown> = Promise.resolve();
  let pending = 0;

  const run = <T>(task: () => Promise<T>): Promise<T> => {
    pending += 1;
    if (pending === 1) onBusyChange?.(true);

    const result = tail.then(task);

    tail = result
      .catch(() => {})
      .finally(() => {
        pending -= 1;
        if (pending === 0) onBusyChange?.(false);
      });

    return result;
  };

  return { run, isBusy: () => pending > 0 };
};
