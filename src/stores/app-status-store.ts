import { create } from "zustand";

type AppStatusState = {
  appInFocus: boolean;
  /** True while either screen's write queue has work waiting or running. */
  unSavedStatus: boolean;
};

export const useAppStatusStore = create<AppStatusState>()(() => ({
  appInFocus: false,
  unSavedStatus: false,
}));

/* ------------------------------ actions ------------------------------ */

export const setAppInFocus = (appInFocus: boolean) => useAppStatusStore.setState({ appInFocus });

const busyQueues = new Set<string>();

/** Pass as a queue's `onBusyChange`. `unSavedStatus` stays true until every named queue is empty. */
export const setQueueBusy = (queueName: string, busy: boolean) => {
  if (busy) busyQueues.add(queueName);
  else busyQueues.delete(queueName);
  useAppStatusStore.setState({ unSavedStatus: busyQueues.size > 0 });
};

/* ------------------------------ selector hooks ------------------------------ */

export const useAppInFocus = () => useAppStatusStore((state) => state.appInFocus);

export const useUnsavedStatus = () => useAppStatusStore((state) => state.unSavedStatus);
