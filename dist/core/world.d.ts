/**
 * Ядро черепашки: поле, черепашки и их команды. Считает координаты так же, как модуль turtle в
 * Python, и отдаёт команды рисования, см. commands.ts. Куда они пойдут, решает Canvas: на страницу,
 * в другой поток или в проверку. Команду выполняет call().
 */
import type { DrawCommand } from "./commands.ts";
import { type Language, type TurtleTexts } from "./texts.ts";
export declare const SHAPES: string[];
/** Ошибка в команде черепашки. type — какой ошибкой её увидит программа, так же её name. */
export declare class TurtleError extends Error {
    readonly type: "TypeError" | "Error";
    constructor(message: string, type?: "TypeError" | "Error");
}
/** Куда черепашка рисует: на страницу, в другой поток или в скрытую сцену проверки. */
export interface Canvas {
    draw(command: DrawCommand): void;
    /** Показывает накопленное. */
    show(): void;
    pause(milliseconds: number): void;
    measure(text: string, font: string): number;
}
type Point = [x: number, y: number];
/** Мир черепашек одного запуска программы: поле и все черепашки на нём. */
export declare class TurtleWorld {
    #private;
    readonly canvas: Canvas;
    /** language — на каком языке объяснять ошибки. Его спрашивают при каждой ошибке. */
    constructor(canvas: Canvas, language: () => Language);
    get texts(): TurtleTexts;
    /** Поле появляется вместе с первой черепашкой. */
    get screen(): Screen;
    newId(): number;
    /** Новая черепашка, возвращает её номер. */
    create(): number;
    /** Выполняет команду черепашки с номером id. Неизвестной команды здесь не бывает: её не дали. */
    call(id: number, name: string, args: unknown[]): unknown;
    number(value: unknown, command: string): number;
    /** Принимает и goTo(x, y), и goTo([x, y]), и goTo({ x, y }). */
    point(x: unknown, y: unknown, command: string): Point;
    /** Превращает название, "#rrggbb" или три числа до 255 в цвет для страницы. */
    color(args: unknown[]): string;
    shape(name: unknown): string;
}
/** Поле, на котором рисуют черепашки. */
declare class Screen {
    #private;
    size: [number, number];
    background: string;
    tracing: number;
    delay: number;
    constructor(world: TurtleWorld);
    send(): void;
    /** Показывает нарисованное. При tracer(n) только каждое n-е изменение, при tracer(0) никогда. */
    changed(duration?: number): void;
    update(): void;
    tracer(n: unknown): number | undefined;
    setDelay(delay: unknown): number | undefined;
    /** Задаёт размер поля. */
    setup(width: unknown, height: unknown): void;
    bgColor(args: unknown[]): string | undefined;
}
/** Имена команд черепашки: их получает объект turtle и подсказка при опечатке. */
export declare const TURTLE_COMMANDS: string[];
export {};
