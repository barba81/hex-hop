import { toPaletteSummary, type PaletteEntity } from "@/types/block";
import { Check, X } from "lucide-react";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { closeEditor } from "@/features/_deprecated/block-list/actions/edit-color";
import { renamePalette } from "@/features/_deprecated/block-list/actions/rename-palette";

type PaletteBlockEditParams = {
    paletteEntity: PaletteEntity
};
const PaletteBlockEdit = ({ paletteEntity }: PaletteBlockEditParams) => {
    const [paletteUpdateEntity, setColorUpdateEntity] = useState(() => (toPaletteSummary(paletteEntity)));
    const handleEdit = () => {
        void closeEditor();
        void renamePalette(paletteEntity.id, paletteUpdateEntity.name);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setColorUpdateEntity((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    return (
        <div className=' h-10 p-1 outline-1 gap-1 flex items-center justify-end bg-background rounded-md'>
            <Input className="h-8 w-auto "
                type="text"
                name="name"
                onChange={(e) => handleChange(e)}
                value={paletteUpdateEntity.name}
                placeholder="Palette name"
            />

            <Button onClick={() => handleEdit()} size='icon-sm' >
                <Check />
            </Button>
            <Button onClick={() => void closeEditor()} size='icon-sm' variant='destructive'>
                <X />
            </Button>
        </div>);
}

export default PaletteBlockEdit;