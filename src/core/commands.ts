/**
 * Команды рисования, которые черепашка отправляет полю. В Programmik такие же шлёт turtle.py для Python.
 * Координаты в шагах черепашки, ось y вверх, углы в градусах против часовой стрелки от оси x.
 */
export type DrawCommand =
  | [op: "screen", width: number, height: number, background: string]
  /** Черепашка появилась, переместилась без движения или изменила вид. */
  | [
      op: "turtle",
      turtle: number,
      x: number,
      y: number,
      heading: number,
      visible: boolean,
      shape: string,
      wide: number,
      long: number,
      outline: number,
      pen: string,
      fill: string,
    ]
  /** Черепашка движется или поворачивается. Если line не 0, за ней остаётся линия с этим номером. */
  | [
      op: "move",
      turtle: number,
      x: number,
      y: number,
      heading: number,
      turn: number,
      duration: number,
      line: number,
      color: string,
      width: number,
    ]
  /** Занимает место для закраски, её контур придёт в polygon. */
  | [op: "fill", item: number, turtle: number]
  | [op: "polygon", item: number, color: string, points: number[]]
  | [op: "dot", item: number, turtle: number, x: number, y: number, size: number, color: string]
  | [
      op: "text",
      item: number,
      turtle: number,
      x: number,
      y: number,
      text: string,
      align: "left" | "center" | "right",
      font: string,
      size: number,
      color: string,
    ]
  /** Отпечаток черепашки на её месте. */
  | [op: "stamp", item: number, turtle: number]
  | [op: "remove", item: number]
  /** Стирает рисунок одной черепашки. 0 — убирает весь рисунок и всех черепашек. */
  | [op: "clear", turtle: number];

export type MoveCommand = Extract<DrawCommand, [op: "move", ...unknown[]]>;
