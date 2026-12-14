import type { DrawCommand } from "../core/commands.ts";
import { Scene, type Cursor } from "./scene.ts";
/** Движение, которое сейчас на экране: линия ещё не дорисована. */
export interface ActiveMove {
    turtle: number;
    cursor: Cursor;
    line: {
        color: string;
        width: number;
    } | null;
}
/**
 * Проигрывает команды черепашки во времени.
 *
 * Программа после движения сама ждёт столько же, сколько оно длится, поэтому очередь не растёт.
 * Время передают снаружи, в миллисекундах.
 */
export declare class TurtlePlayer {
    #private;
    scene: Scene;
    active: ActiveMove | null;
    /** Рисовала ли программа хоть что-нибудь. */
    get used(): boolean;
    /** Сообщает, когда есть что показать. Возвращает отписку. */
    subscribe(listener: () => void): () => void;
    add(commands: DrawCommand[], now: number): void;
    reset(): void;
    /** Показывает рисунок заново: первые ready команд сразу, остальные в движении. */
    replay(commands: DrawCommand[], ready: number, now: number): void;
    /** Доигрывает всё, что должно было случиться к этому моменту. Возвращает, есть ли продолжение. */
    advance(now: number): boolean;
}
