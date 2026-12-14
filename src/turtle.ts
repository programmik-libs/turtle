/**
 * Черепашки для программ: готовая turtle и new Turtle(). Команды выполняет ядро, см. core/world.ts.
 * Рисуют они на поле, которое даёт useWorld(): на странице браузера это холст, см. page.ts.
 */
import type { TurtleWorld } from "./core/world.ts";
import { pageWorld } from "./page.ts";

/** Цвет: название, например "red", или "#rrggbb", или три числа от 0 до 255. */
export type Color = string | readonly [red: number, green: number, blue: number];

/** Точка на поле. Команды принимают и (x, y), и [x, y], и { x, y }. */
export interface Position {
  x: number;
  y: number;
}

type Point = Position | readonly [x: number, y: number];
type Speed = number | "fastest" | "fast" | "normal" | "slow" | "slowest";
type Font = string | readonly [family: string, size?: number, style?: string];

let world: () => TurtleWorld = pageWorld;

const ids = new WeakMap<Turtle, number>();
/** Готовая черепашка появляется на поле только с первой командой: без неё поля нет. */
let lazy = false;
let first: Turtle | null = null;

/** Подменяет поле, на котором рисуют черепашки. Для тестов: страница там не нужна. */
export function useWorld(next: () => TurtleWorld): void {
  world = next;
  if (first) ids.delete(first);
}

function run(self: Turtle, name: string, args: unknown[]): unknown {
  let id = ids.get(self);
  if (id === undefined && self === first) {
    id = world().create();
    ids.set(self, id);
  }
  return world().call(id ?? 0, name, args);
}

/** Черепашка. Команды как в модуле turtle Python, длинные названия слитно: penUp, beginFill. */
export class Turtle {
  /** Новая черепашка сразу появляется в середине поля. */
  constructor() {
    if (!lazy) ids.set(this, world().create());
  }

  // Движение. Шаги — точки поля, углы в градусах.

  /** Вперёд на distance шагов. */
  forward(distance: number): void {
    run(this, "forward", [distance]);
  }
  fd(distance: number): void {
    run(this, "fd", [distance]);
  }
  /** Назад на distance шагов, не поворачиваясь. */
  back(distance: number): void {
    run(this, "back", [distance]);
  }
  backward(distance: number): void {
    run(this, "backward", [distance]);
  }
  bk(distance: number): void {
    run(this, "bk", [distance]);
  }
  /** Налево, против часовой стрелки. */
  left(angle: number): void {
    run(this, "left", [angle]);
  }
  lt(angle: number): void {
    run(this, "lt", [angle]);
  }
  /** Направо, по часовой стрелке. */
  right(angle: number): void {
    run(this, "right", [angle]);
  }
  rt(angle: number): void {
    run(this, "rt", [angle]);
  }
  /** В точку поля. Середина поля — (0, 0), ось y вверх. */
  goTo(x: number | Point, y?: number): void {
    run(this, "goTo", [x, y]);
  }
  setPosition(x: number | Point, y?: number): void {
    run(this, "setPosition", [x, y]);
  }
  setX(x: number): void {
    run(this, "setX", [x]);
  }
  setY(y: number): void {
    run(this, "setY", [y]);
  }
  /** В середину поля, носом вправо. */
  home(): void {
    run(this, "home", []);
  }
  /** Повернуться носом в сторону angle: 0 — вправо, 90 — вверх. */
  setHeading(angle: number): void {
    run(this, "setHeading", [angle]);
  }
  /** Круг радиусом radius. Центр слева, а если радиус меньше нуля — справа. */
  circle(radius: number, extent?: number, steps?: number): void {
    run(this, "circle", [radius, extent, steps]);
  }
  /** Скорость от 1 до 10, 0 — без движения, сразу. */
  speed(): number;
  speed(speed: Speed): void;
  speed(speed?: Speed): number | void {
    return run(this, "speed", [speed]) as number | undefined;
  }

  // Где черепашка.

  position(): Position {
    return run(this, "position", []) as Position;
  }
  xcor(): number {
    return run(this, "xcor", []) as number;
  }
  ycor(): number {
    return run(this, "ycor", []) as number;
  }
  heading(): number {
    return run(this, "heading", []) as number;
  }
  distance(x: number | Point, y?: number): number {
    return run(this, "distance", [x, y]) as number;
  }
  towards(x: number | Point, y?: number): number {
    return run(this, "towards", [x, y]) as number;
  }

  // Перо.

  /** Опустить перо: черепашка рисует, когда идёт. */
  penDown(): void {
    run(this, "penDown", []);
  }
  /** Поднять перо: черепашка идёт без линии. */
  penUp(): void {
    run(this, "penUp", []);
  }
  isDown(): boolean {
    return run(this, "isDown", []) as boolean;
  }
  /** Толщина линии. */
  penSize(): number;
  penSize(width: number): void;
  penSize(width?: number): number | void {
    return run(this, "penSize", [width]) as number | undefined;
  }
  width(): number;
  width(width: number): void;
  width(width?: number): number | void {
    return run(this, "width", [width]) as number | undefined;
  }
  /** Цвет линии. */
  penColor(): string;
  penColor(color: Color): void;
  penColor(red: number, green: number, blue: number): void;
  penColor(...color: unknown[]): string | void {
    return run(this, "penColor", color) as string | undefined;
  }
  /** Цвет закраски. */
  fillColor(): string;
  fillColor(color: Color): void;
  fillColor(red: number, green: number, blue: number): void;
  fillColor(...color: unknown[]): string | void {
    return run(this, "fillColor", color) as string | undefined;
  }
  /** Цвет линии и закраски. Два цвета — сначала линия, потом закраска. */
  color(): [pen: string, fill: string];
  color(color: Color): void;
  color(pen: Color, fill: Color): void;
  color(red: number, green: number, blue: number): void;
  color(...color: unknown[]): [string, string] | void {
    return run(this, "color", color) as [string, string] | undefined;
  }

  // Закраска, точки, надписи.

  /** Начать закраску: всё, что черепашка обойдёт до endFill(), закрасится. */
  beginFill(): void {
    run(this, "beginFill", []);
  }
  endFill(): void {
    run(this, "endFill", []);
  }
  filling(): boolean {
    return run(this, "filling", []) as boolean;
  }
  /** Точка диаметром size там, где стоит черепашка. */
  dot(size?: number, ...color: unknown[]): void;
  dot(color: Color): void;
  dot(...args: unknown[]): void {
    run(this, "dot", args);
  }
  /** Надпись там, где стоит черепашка. */
  write(text: unknown, move?: boolean, align?: "left" | "center" | "right", font?: Font): void {
    run(this, "write", [text, move, align, font]);
  }
  /** Отпечаток черепашки. Возвращает его номер для clearStamp(). */
  stamp(): number {
    return run(this, "stamp", []) as number;
  }
  clearStamp(stamp: number): void {
    run(this, "clearStamp", [stamp]);
  }
  clearStamps(): void {
    run(this, "clearStamps", []);
  }

  // Как черепашка выглядит.

  showTurtle(): void {
    run(this, "showTurtle", []);
  }
  hideTurtle(): void {
    run(this, "hideTurtle", []);
  }
  isVisible(): boolean {
    return run(this, "isVisible", []) as boolean;
  }
  /** Форма: "arrow", "blank", "circle", "classic", "square", "triangle" или "turtle". */
  shape(): string;
  shape(name: string): void;
  shape(name?: string): string | void {
    return run(this, "shape", [name]) as string | undefined;
  }
  /** Во сколько раз черепашка шире и длиннее обычной и толщина её контура. */
  shapeSize(): [wide: number, long: number, outline: number];
  shapeSize(wide: number, long?: number, outline?: number): void;
  shapeSize(wide?: number, long?: number, outline?: number): [number, number, number] | void {
    return run(this, "shapeSize", [wide, long, outline]) as [number, number, number] | undefined;
  }

  // Стереть и отменить.

  /** Стирает рисунок этой черепашки, сама она остаётся на месте. */
  clear(): void {
    run(this, "clear", []);
  }
  /** Стирает рисунок и возвращает черепашку в середину, как в начале. */
  reset(): void {
    run(this, "reset", []);
  }
  /** Отменяет последнюю команду. */
  undo(): void {
    run(this, "undo", []);
  }

  // Поле. Как в модуле turtle Python, его команды есть у каждой черепашки.

  /** Цвет поля. */
  bgColor(): string;
  bgColor(color: Color): void;
  bgColor(red: number, green: number, blue: number): void;
  bgColor(...color: unknown[]): string | void {
    return run(this, "bgColor", color) as string | undefined;
  }
  /** Размер поля в шагах. Сначала 600 на 500. */
  setup(width?: number, height?: number): void {
    run(this, "setup", [width, height]);
  }
  /** tracer(0) — рисовать без движения и показать в update(). tracer(1) — снова с движением. */
  tracer(): number;
  tracer(n: number): void;
  tracer(n?: number): number | void {
    return run(this, "tracer", [n]) as number | undefined;
  }
  update(): void {
    run(this, "update", []);
  }
  /** Пауза между кадрами движения в миллисекундах. */
  delay(): number;
  delay(milliseconds: number): void;
  delay(milliseconds?: number): number | void {
    return run(this, "delay", [milliseconds]) as number | undefined;
  }
}

/** Готовая черепашка. Новую создаёт new turtle.Turtle(), как turtle.Turtle() в Python. */
export interface DefaultTurtle extends Turtle {
  readonly Turtle: typeof Turtle;
}

lazy = true;
first = new Turtle();
lazy = false;
Object.defineProperty(first, "Turtle", { value: Turtle });

export const turtle = first as DefaultTurtle;
