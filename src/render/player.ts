import type { DrawCommand, MoveCommand } from "../core/commands.ts";
import { Scene, type Cursor } from "./scene.ts";

/** Движение, которое сейчас на экране: линия ещё не дорисована. */
export interface ActiveMove {
  turtle: number;
  cursor: Cursor;
  line: { color: string; width: number } | null;
}

/**
 * Проигрывает команды черепашки во времени.
 *
 * Программа после движения сама ждёт столько же, сколько оно длится, поэтому очередь не растёт.
 * Время передают снаружи, в миллисекундах.
 */
export class TurtlePlayer {
  scene = new Scene();
  active: ActiveMove | null = null;

  #listener: (() => void) | undefined;
  #queue: { command: DrawCommand; arrived: number }[] = [];
  /** Когда закончилось последнее движение. */
  #free = 0;

  /** Рисовала ли программа хоть что-нибудь. */
  get used(): boolean {
    return this.#queue.length > 0 || this.scene.cursors.size > 0 || this.scene.revision > 0;
  }

  /** Сообщает, когда есть что показать. Возвращает отписку. */
  subscribe(listener: () => void): () => void {
    this.#listener = listener;
    return () => {
      if (this.#listener === listener) this.#listener = undefined;
    };
  }

  add(commands: DrawCommand[], now: number): void {
    for (const command of commands) this.#queue.push({ command, arrived: now });
    // Не ждём кадра: в фоновой вкладке их нет, и очередь росла бы.
    this.advance(now);
    this.#listener?.();
  }

  reset(): void {
    this.scene = new Scene();
    this.active = null;
    this.#queue = [];
    this.#free = 0;
    this.#listener?.();
  }

  /** Показывает рисунок заново: первые ready команд сразу, остальные в движении. */
  replay(commands: DrawCommand[], ready: number, now: number): void {
    this.reset();
    for (const command of commands.slice(0, ready)) this.scene.apply(command);
    this.add(commands.slice(ready), now);
  }

  /** Доигрывает всё, что должно было случиться к этому моменту. Возвращает, есть ли продолжение. */
  advance(now: number): boolean {
    this.active = null;
    let done = 0;
    for (const { command, arrived } of this.#queue) {
      if (command[0] === "move" && command[6] > 0) {
        const start = Math.max(this.#free, arrived);
        const duration = command[6];
        if (now < start + duration) {
          this.active = this.#interpolate(command, Math.max(0, now - start) / duration);
          break;
        }
        this.#free = start + duration;
      }
      this.scene.apply(command);
      done += 1;
    }
    this.#queue.splice(0, done);
    return this.#queue.length > 0;
  }

  #interpolate(command: MoveCommand, progress: number): ActiveMove | null {
    const [, turtle, x, y, heading, turn, , line, color, width] = command;
    const cursor = this.scene.cursors.get(turtle);
    if (!cursor) return null;
    return {
      turtle,
      cursor: {
        ...cursor,
        x: cursor.x + (x - cursor.x) * progress,
        y: cursor.y + (y - cursor.y) * progress,
        heading: turn ? heading - turn * (1 - progress) : heading,
      },
      line: line ? { color, width } : null,
    };
  }
}
