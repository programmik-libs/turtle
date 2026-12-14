/**
 * Черепашки для программ: готовая turtle и new Turtle(). Команды выполняет ядро, см. core/world.ts.
 * Рисуют они на поле, которое даёт useWorld(): на странице браузера это холст, см. page.ts.
 */
import type { TurtleWorld } from "./core/world.ts";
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
/** Подменяет поле, на котором рисуют черепашки. Для тестов: страница там не нужна. */
export declare function useWorld(next: () => TurtleWorld): void;
/** Черепашка. Команды как в модуле turtle Python, длинные названия слитно: penUp, beginFill. */
export declare class Turtle {
    /** Новая черепашка сразу появляется в середине поля. */
    constructor();
    /** Вперёд на distance шагов. */
    forward(distance: number): void;
    fd(distance: number): void;
    /** Назад на distance шагов, не поворачиваясь. */
    back(distance: number): void;
    backward(distance: number): void;
    bk(distance: number): void;
    /** Налево, против часовой стрелки. */
    left(angle: number): void;
    lt(angle: number): void;
    /** Направо, по часовой стрелке. */
    right(angle: number): void;
    rt(angle: number): void;
    /** В точку поля. Середина поля — (0, 0), ось y вверх. */
    goTo(x: number | Point, y?: number): void;
    setPosition(x: number | Point, y?: number): void;
    setX(x: number): void;
    setY(y: number): void;
    /** В середину поля, носом вправо. */
    home(): void;
    /** Повернуться носом в сторону angle: 0 — вправо, 90 — вверх. */
    setHeading(angle: number): void;
    /** Круг радиусом radius. Центр слева, а если радиус меньше нуля — справа. */
    circle(radius: number, extent?: number, steps?: number): void;
    /** Скорость от 1 до 10, 0 — без движения, сразу. */
    speed(): number;
    speed(speed: Speed): void;
    position(): Position;
    xcor(): number;
    ycor(): number;
    heading(): number;
    distance(x: number | Point, y?: number): number;
    towards(x: number | Point, y?: number): number;
    /** Опустить перо: черепашка рисует, когда идёт. */
    penDown(): void;
    /** Поднять перо: черепашка идёт без линии. */
    penUp(): void;
    isDown(): boolean;
    /** Толщина линии. */
    penSize(): number;
    penSize(width: number): void;
    width(): number;
    width(width: number): void;
    /** Цвет линии. */
    penColor(): string;
    penColor(color: Color): void;
    penColor(red: number, green: number, blue: number): void;
    /** Цвет закраски. */
    fillColor(): string;
    fillColor(color: Color): void;
    fillColor(red: number, green: number, blue: number): void;
    /** Цвет линии и закраски. Два цвета — сначала линия, потом закраска. */
    color(): [pen: string, fill: string];
    color(color: Color): void;
    color(pen: Color, fill: Color): void;
    color(red: number, green: number, blue: number): void;
    /** Начать закраску: всё, что черепашка обойдёт до endFill(), закрасится. */
    beginFill(): void;
    endFill(): void;
    filling(): boolean;
    /** Точка диаметром size там, где стоит черепашка. */
    dot(size?: number, ...color: unknown[]): void;
    dot(color: Color): void;
    /** Надпись там, где стоит черепашка. */
    write(text: unknown, move?: boolean, align?: "left" | "center" | "right", font?: Font): void;
    /** Отпечаток черепашки. Возвращает его номер для clearStamp(). */
    stamp(): number;
    clearStamp(stamp: number): void;
    clearStamps(): void;
    showTurtle(): void;
    hideTurtle(): void;
    isVisible(): boolean;
    /** Форма: "arrow", "blank", "circle", "classic", "square", "triangle" или "turtle". */
    shape(): string;
    shape(name: string): void;
    /** Во сколько раз черепашка шире и длиннее обычной и толщина её контура. */
    shapeSize(): [wide: number, long: number, outline: number];
    shapeSize(wide: number, long?: number, outline?: number): void;
    /** Стирает рисунок этой черепашки, сама она остаётся на месте. */
    clear(): void;
    /** Стирает рисунок и возвращает черепашку в середину, как в начале. */
    reset(): void;
    /** Отменяет последнюю команду. */
    undo(): void;
    /** Цвет поля. */
    bgColor(): string;
    bgColor(color: Color): void;
    bgColor(red: number, green: number, blue: number): void;
    /** Размер поля в шагах. Сначала 600 на 500. */
    setup(width?: number, height?: number): void;
    /** tracer(0) — рисовать без движения и показать в update(). tracer(1) — снова с движением. */
    tracer(): number;
    tracer(n: number): void;
    update(): void;
    /** Пауза между кадрами движения в миллисекундах. */
    delay(): number;
    delay(milliseconds: number): void;
}
/** Готовая черепашка. Новую создаёт new turtle.Turtle(), как turtle.Turtle() в Python. */
export interface DefaultTurtle extends Turtle {
    readonly Turtle: typeof Turtle;
}
export declare const turtle: DefaultTurtle;
export {};
