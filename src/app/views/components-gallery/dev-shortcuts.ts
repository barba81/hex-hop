import { setView, useViewStore } from "@/stores/view-store";

/** Dev only: Cmd/Ctrl+Shift+K opens the components gallery, and again goes back to the view you were on. */
export const registerDevShortcuts = () => {
  let previousView = useViewStore.getState().view;

  window.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || event.key.toLowerCase() !== "k") return;
    event.preventDefault();

    const { view } = useViewStore.getState();
    if (view === "components") {
      setView(previousView);
    } else {
      previousView = view;
      setView("components");
    }
  });
};
