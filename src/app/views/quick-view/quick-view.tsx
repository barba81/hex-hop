import ViewSizeButton from "@/app/view-size-button";

/** The view the app starts on. The old color list is its own view now: setView("clipboard"). */
const QuickView = () => (
  <div data-tauri-drag-region className="flex shrink-0 items-center justify-end px-1 py-0.5">
    <ViewSizeButton />
  </div>
);

export default QuickView;
