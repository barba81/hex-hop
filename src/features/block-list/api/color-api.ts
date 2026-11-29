import { ColorRequest, ColorEntity } from "@/types/color";
import { invoke } from "@tauri-apps/api/core";


export const colorApi = {
    async addColor(colorRequest: ColorRequest) {
        return await invoke<ColorEntity>("create_color", {
            color: colorRequest,
        });
    }

}