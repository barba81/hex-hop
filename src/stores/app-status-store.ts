import { getCurrentWindow } from "@tauri-apps/api/window";
import { create } from "zustand";

/** quick = the small popup window, big = the maximized window. */
export type ViewMode = "quick" | "big";

type AppStatusState = {
  viewMode: ViewMode;
  /** True while either screen's write queue has work waiting or running. */
  unSavedStatus: boolean;
};

export const useAppStatusStore = create<AppStatusState>()(() => ({
  viewMode: "quick",
  unSavedStatus: false,
}));

/* ------------------------------ actions ------------------------------ */

export const setViewMode = (viewMode: ViewMode) => useAppStatusStore.setState({ viewMode });

/** Maximized = big view, normal size = quick view. Covers the header buttons and any OS maximize. */
export const watchViewMode = async () => {
  const appWindow = getCurrentWindow();
  const syncViewMode = async () => setViewMode((await appWindow.isMaximized()) ? "big" : "quick");
  await syncViewMode();
  await appWindow.onResized(() => void syncViewMode());
};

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
