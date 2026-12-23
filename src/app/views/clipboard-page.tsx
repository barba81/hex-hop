/* eslint-disable @typescript-eslint/no-restricted-imports -- shows deprecated code on purpose until it is replaced */
import { useEffect } from "react";
import { loadClipboardData } from "@/features/_deprecated/block-list/actions/load-clipboard-data";
import ClipboardLayout from "@/features/_deprecated/block-list/components/clipboard-layout";

/** The old color list (deprecated block-list). Loads its data each time you open it. */
const ClipboardPage = () => {
  useEffect(() => {
    void loadClipboardData();
  }, []);

  return <ClipboardLayout onRetry={() => void loadClipboardData()} />;
};

export default ClipboardPage;
