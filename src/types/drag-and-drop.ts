export interface DraggableData {
  blockId: number;
  kind: 'droppable' | 'block' | 'palette';
  palette: string | null
}
