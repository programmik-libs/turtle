import type { DrawCommand } from "../core/commands.ts";
/** Сколько линий, точек и надписей храним. Старые убираем: вечный цикл не должен съесть память. */
export declare const MAX_ITEMS = 100000;
export interface Cursor {
    x: number;
    y: number;
    heading: number;
    visible: boolean;
    shape: string;
    /** Во сколько раз растянута поперёк и вдоль. */
    wide: number;
    long: number;
    outline: number;
    pen: string;
    fill: string;
}
export type Item = {
    id: number;
    turtle: number;
} & ({
    kind: "line";
    from: Point;
    to: Point;
    color: string;
    width: number;
} | {
    kind: "fill";
    points: number[];
    color: string;
} | {
    kind: "dot";
    at: Point;
    size: number;
    color: string;
} | {
    kind: "text";
    at: Point;
    text: string;
    align: "left" | "center" | "right";
    font: string;
    size: number;
    color: string;
} | {
    kind: "stamp";
    cursor: Cursor;
});
export type Point = readonly [x: number, y: number];
/** Часть поля: в шагах черепашки, ось y вверх. */
export interface Box {
    left: number;
    right: number;
    bottom: number;
    top: number;
}
/** Готовый рисунок: поле и всё, что на нём нарисовано, без самих черепашек. */
export interface Drawing {
    width: number;
    height: number;
    background: string;
    items: Item[];
}
/** Что сейчас нарисовано. О canvas и времени ничего не знает. */
export declare class Scene implements Drawing {
    #private;
    width: number;
    height: number;
    background: string;
    /** В порядке рисования: следующие ложатся поверх. */
    items: Item[];
    cursors: Map<number, Cursor>;
    /** Меняется, когда изменилось уже нарисованное и одного дорисовывания новых линий мало. */
    revision: number;
    constructor(limit?: number);
    apply(command: DrawCommand): void;
}
