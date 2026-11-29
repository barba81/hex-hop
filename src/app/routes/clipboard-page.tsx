import ClipboardLayout from "@/features/block-list/components/clipboard-layout";
import { initData } from "@/app/hooks/use-init-action";

const ClipboardPage = () => <ClipboardLayout onRetry={() => void initData()} />;

export default ClipboardPage;
