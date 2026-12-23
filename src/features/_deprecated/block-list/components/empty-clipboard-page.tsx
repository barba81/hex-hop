import { Clipboard } from "lucide-react";

const EmptyClipboardPage = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 opacity-[0.15]">
      <Clipboard size={120} strokeWidth={2} />
      <div className="text-center">
        <h2 className="text-4xl font-bold tracking-tight">HexHop</h2>
        <p className="mt-2 text-2xl">No colors captured</p>
        <p className="mt-2 text-sm">Pick a color from your screen</p>
      </div>
    </div>
  );
};

export default EmptyClipboardPage;
