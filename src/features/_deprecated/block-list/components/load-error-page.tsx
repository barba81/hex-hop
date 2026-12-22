import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type LoadErrorPageProps = {
  onRetry: () => void;
};

/** Shown in place of the block list when loading at startup failed (AC-13). */
const LoadErrorPage = ({ onRetry }: LoadErrorPageProps) => {
  return (
    <div
      role="alert"
      className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <div className="flex flex-col items-center gap-2 opacity-60">
        <TriangleAlert size={64} strokeWidth={1.75} className="text-destructive" />
        <h2 className="text-xl font-bold tracking-tight">Couldn&apos;t load your colors</h2>
        <p className="text-sm text-muted-foreground">
          Something went wrong while reading them. Try again in a moment.
        </p>
      </div>
      <Button variant="outline" onClick={onRetry}>
        <RotateCw />
        Retry
      </Button>
    </div>
  );
};

export default LoadErrorPage;
