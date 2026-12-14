/**
 * Показ рисунка черепашки на холсте: сцена из команд рисования, проигрывание их во времени и
 * рисование на canvas. О том, кто прислал команды, ничего не знает.
 */
export {
  MAX_ITEMS,
  Scene,
  type Box,
  type Cursor,
  type Drawing,
  type Item,
  type Point,
} from "./scene.ts";
export { TurtlePlayer, type ActiveMove } from "./player.ts";
export { TurtlePainter, paintDrawing } from "./painter.ts";
export { drawCursor } from "./shapes.ts";
