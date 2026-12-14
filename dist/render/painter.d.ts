import type { TurtlePlayer } from "./player.ts";
import type { Box, Drawing } from "./scene.ts";
/**
 * Рисует сцену на canvas. Готовый рисунок хранится на отдельном слое, и в каждом кадре на него
 * добавляется только новое. Черепашки рисуются поверх.
 */
export declare class TurtlePainter {
    #private;
    constructor(canvas: HTMLCanvasElement);
    /** boxWidth и boxHeight — место на странице в пикселях CSS, поле вписывается в него целиком. */
    paint(player: TurtlePlayer, boxWidth: number, boxHeight: number, pixelRatio: number): void;
}
/** Рисует на canvas готовый рисунок: только часть поля view, scale пикселей в шаге. */
export declare function paintDrawing(canvas: HTMLCanvasElement, drawing: Drawing, view: Box, scale: number, pixelRatio: number): void;
