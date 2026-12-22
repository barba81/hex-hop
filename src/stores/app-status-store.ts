import { create } from "zustand";

/** quick = the small popup window, big = the maximized window. */
export type ViewMode = "quick" | "big";

type AppStatusState = {
  appInFocus: boolean;
  viewMode: ViewMode;
  /** True while either screen's write queue has work waiting or running. */
  unSavedStatus: boolean;
};

export const useAppStatusStore = create<AppStatusState>()(() => ({
  appInFocus: false,
  viewMode: "quick",
  unSavedStatus: false,
}));

/* ------------------------------ actions ------------------------------ */

/** Also mirrors focus onto <html data-app-focus>, which drives the app-blur: Tailwind variant. */
export const setAppInFocus = (appInFocus: boolean) => {
  document.documentElement.dataset.appFocus = String(appInFocus);
  useAppStatusStore.setState({ appInFocus });
};

export const setViewMode = (viewMode: ViewMode) => useAppStatusStore.setState({ viewMode });

const busyQueues = new Set<string>();

/** Pass as a queue's `onBusyChange`. `unSavedStatus` stays true until every named queue is empty. */
export const setQueueBusy = (queueName: string, busy: boolean) => {
  if (busy) busyQueues.add(queueName);
  else busyQueues.delete(queueName);
  useAppStatusStore.setState({ unSavedStatus: busyQueues.size > 0 });
};

/* ------------------------------ selector hooks ------------------------------ */

export const useViewMode = () => useAppStatusStore((state) => state.viewMode);

export const useUnsavedStatus = () => useAppStatusStore((state) => state.unSavedStatus);
