import { useAppStore } from "@/stores/app-store"

export const useColorBlock = () => {
    const setEditBlock = useAppStore((state) => state.setEditBlock);
    const deleteColorBlock = useAppStore((state) => state.deleteColorBlock);
    return {setEditBlock, deleteColorBlock}
}