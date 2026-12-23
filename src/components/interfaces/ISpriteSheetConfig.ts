export interface ISpriteSheetConfig {
    name: string;
    path: string;
    totalFrames: number;
    frameEdges?: number[];
    frameWidth: number;
    frameHeight: number;
    startX: number;
    startY: number;
    rows: number;
    columns: number;
}
