import { initData } from "@/app/init";
import ClipboardLayout from "@/features/block-list/components/clipboard-layout";

/** The small window: just the clipboard color list. */
const QuickView = () => <ClipboardLayout onRetry={() => void initData()} />;

export default QuickView;
