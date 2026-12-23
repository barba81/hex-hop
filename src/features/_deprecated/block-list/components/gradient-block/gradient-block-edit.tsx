import type { ChangeEvent } from "react";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setEditBlock } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { toGradientSummary } from "@/types/gradient";
import type { GradientEntity, GradientEntitySummary } from "@/types/gradient";

type GradientBlockEditParams = {
  gradientEntity: GradientEntity;
};

const GradientBlockEdit = ({ gradientEntity }: GradientBlockEditParams) => {
  const [gradientUpdate, setColorUpdateEntity] = useState<GradientEntitySummary>(() =>
    toGradientSummary(gradientEntity),
  );
  const handleEdit = async () => {
    setEditBlock(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setColorUpdateEntity((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="flex h-10 items-center justify-end gap-1 rounded-md bg-background p-1 outline-1">
      <Input
        type="text"
        onChange={(e) => handleChange(e)}
        name="name"
        value={gradientUpdate.name}
        placeholder="Gradient name"
        className={`text-xs transition-colors`}
      />

      <Button onClick={() => void handleEdit()} size="icon-sm">
        <Check />
      </Button>
      <Button onClick={() => setEditBlock(null)} size="icon-sm" variant="destructive">
        <X />
      </Button>
    </div>
  );
};

export default GradientBlockEdit;
