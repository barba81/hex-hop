import { create } from "zustand";

type AppStatusState = {
  unSavedStatus: boolean;
};

export const useAppStatusStore = create<AppStatusState>()(() => ({
  unSavedStatus: false,
}));

/* ------------------------------ actions ------------------------------ */

const busyQueues = new Set<string>();

/** Pass as a queue's `onBusyChange`. `unSavedStatus` stays true until every named queue is empty. */
export const setQueueBusy = (queueName: string, busy: boolean) => {
  if (busy) busyQueues.add(queueName);
  else busyQueues.delete(queueName);
  useAppStatusStore.setState({ unSavedStatus: busyQueues.size > 0 });
};

/* ------------------------------ selector hooks ------------------------------ */

export const useUnsavedStatus = () => useAppStatusStore((state) => state.unSavedStatus);
