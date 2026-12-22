import { Check, RefreshCw, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HexAlphaColorPicker } from "react-colorful";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { cancelColorEdit, changeEditedColor, finishColorEdit } from "@/features/_deprecated/block-list/actions/edit-color";
import type { ColorValues } from "@/features/_deprecated/block-list/actions/edit-color";
import type { ColorEntity } from "@/types/color";
import { getSmartColorName } from "@/features/_deprecated/block-list/utils/create-color-name";
import { colorEntityToColor, hexaToRgbaNormalized, toHex8 } from "@/features/_deprecated/block-list/utils/color-format-changer";


type ColorBlockEditParams = {
    colorEntity: ColorEntity
};
type ColorNameInputProps = {
    value: string;
    onChange: (value: string) => void;
    onRefresh: () => Promise<void>;
};

const ColorNameInput = ({
    value,
    onChange,
    onRefresh,
}: ColorNameInputProps) => {
    return (
        <InputGroup className="h-6 col-span-2">
            <InputGroupInput
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="text-xs"
                placeholder="Color Name"
            />

            <InputGroupAddon align="inline-end">
                <Tooltip>
                    <TooltipTrigger >
                        <Button
                            onClick={onRefresh}
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                        >
                            <RefreshCw />
                        </Button>
                    </TooltipTrigger>

                    <TooltipContent>
                        Generate name
                    </TooltipContent>
                </Tooltip>
            </InputGroupAddon>
        </InputGroup>
    );
};

type ColorInputChannelProps = {
    channel: string;
    textColor?: string;
    value: number | null;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    name: string;
};

const ColorInputChannel = ({
    channel,
    textColor = "",
    value,
    onChange,
    name,
    ...props
}: ColorInputChannelProps) => {
    const label = channel.toUpperCase();

    return (
        <InputGroup className="h-6 ">
            <InputGroupAddon
                align="inline-end"
                className={textColor}
                {...props}
            >
                {channel}
            </InputGroupAddon>

            <InputGroupInput
                type="text"
                name={name}
                value={value?.toFixed(3) ?? ""}
                onChange={onChange}
                placeholder={label}
                className="text-xs transition-colors"
            />
        </InputGroup>
    );
};

type ColorBoxPreviewProps = {
    color: string;
    onChange: (color: string) => void;
};

const ColorBoxPreview = ({
    color,
    onChange,
}: ColorBoxPreviewProps) => {
    const handleColorBox = (newColor: string) => {
        onChange(newColor);
    };

    return (
        <Popover>
            <PopoverTrigger>
                <div className="overflow-hidden bg-checkerboard w-12 h-12 rounded-md">
                    <div
                        className="transition-opacity w-full h-full"
                        style={{
                            backgroundColor: color,
                        }}
                    />
                </div>
            </PopoverTrigger>

            <PopoverContent className="w-auto p-3">
                <HexAlphaColorPicker
                    color={color}
                    onChange={handleColorBox}
                />
            </PopoverContent>
        </Popover>
    );
};


type ColorDraft = Omit<ColorValues, "r" | "g" | "b" | "alpha"> & {
    r: number | null;
    g: number | null;
    b: number | null;
    alpha?: number | null;
};

/** The draft as savable values, or `null` while a channel is not a number. */
const toValues = ({ r, g, b, alpha, name }: ColorDraft): ColorValues | null =>
    r === null || g === null || b === null || alpha === null ? null : { r, g, b, alpha, name };

const ColorBlockEdit = ({ colorEntity }: ColorBlockEditParams) => {
    // The edit session (actions/edit-color.ts) saves as you type; this is only the visible draft.
    const [colorUpdateEntity, setColorUpdateEntity] = useState<ColorDraft>(() => ({
        r: colorEntity.r,
        g: colorEntity.g,
        b: colorEntity.b,
        alpha: colorEntity.alpha,
        name: colorEntity.name,
    }));

    const updateDraft = (patch: Partial<ColorDraft>) => {
        const next = { ...colorUpdateEntity, ...patch };
        setColorUpdateEntity(next);
        const values = toValues(next);
        if (values) changeEditedColor(values);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const num = parseFloat(value);

        if (["r", "g", "b"].includes(name)) {
            updateDraft({ [name]: isNaN(num) ? null : Math.min(255, Math.max(0, num)) / 255 });
        } else if (name === "a") {
            updateDraft({ alpha: isNaN(num) ? null : num });
        }
    };

    const handleRefreshName = async () => {
        const newName = await getSmartColorName(
            colorEntityToColor({ ...colorEntity, ...toValues(colorUpdateEntity) })
        );
        updateDraft({ name: newName });
    };

    const handleColorBox = (newColor: string) => {
        const color = hexaToRgbaNormalized(newColor);
        if (color) updateDraft(color);
    };

    const handleEdit = () => {
        void finishColorEdit(toValues(colorUpdateEntity) ?? undefined);
    };

    const preview = { ...colorEntity, ...toValues(colorUpdateEntity) };

    return (
        <div className="h-15 p-2 gap-2 shrink-0 rounded-md relative flex flex-row items-center outline-1 overflow-hidden bg-background">

            <ColorBoxPreview
                color={toHex8(preview)}
                onChange={handleColorBox}
            />

            <div className="flex flex-col gap-1">
                <div className="flex-1 flex justify-between items-top gap-1">
                    <div className="grid grid-cols-3 gap-1">
                        <ColorInputChannel
                            channel="R"
                            textColor="text-red-400"
                            name="r"
                            value={colorUpdateEntity.r}
                            onChange={handleChange}
                        />
                        <ColorInputChannel
                            channel="G"
                            textColor="text-green-400"
                            name="g"
                            value={colorUpdateEntity.g}
                            onChange={handleChange}
                        />
                        <ColorInputChannel
                            channel="B"
                            textColor="text-blue-400"
                            name="b"
                            value={colorUpdateEntity.b}
                            onChange={handleChange}
                        />
                    </div>

                    <Button
                        variant="destructive"
                        size="icon-xs"
                        onClick={() => void cancelColorEdit()}
                    >
                        <X />
                    </Button>
                </div>

                <div className="flex items-center justify-end gap-1">
                    <div className="grid grid-cols-3 gap-1">
                        <ColorInputChannel
                            channel="A"
                            name="a"
                            value={colorUpdateEntity.alpha ?? 1}
                            onChange={handleChange}
                        />

                        <ColorNameInput 
                            value={colorUpdateEntity.name ?? "Color name"}
                            onChange={(value) => updateDraft({ name: value })}
                            onRefresh={handleRefreshName}
                        />
                    </div>

                    <Button
                        onClick={handleEdit}
                        size="icon-xs"
                        className="bg-green-900"
                    >
                        <Check />
                    </Button>

                </div>
            </div>
        </div>
    );
};
export default ColorBlockEdit;

