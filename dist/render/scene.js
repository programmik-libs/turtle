/** Сколько линий, точек и надписей храним. Старые убираем: вечный цикл не должен съесть память. */
export const MAX_ITEMS = 100_000;
/** Что сейчас нарисовано. О canvas и времени ничего не знает. */
export class Scene {
    width = 600;
    height = 500;
    background = "white";
    /** В порядке рисования: следующие ложатся поверх. */
    items = [];
    cursors = new Map();
    /** Меняется, когда изменилось уже нарисованное и одного дорисовывания новых линий мало. */
    revision = 0;
    #limit;
    constructor(limit = MAX_ITEMS) {
        this.#limit = limit;
    }
    apply(command) {
        switch (command[0]) {
            case "screen":
                [, this.width, this.height, this.background] = command;
                this.revision += 1;
                break;
            case "turtle": {
                const [, id, x, y, heading, visible, shape, wide, long, outline, pen, fill] = command;
                this.cursors.set(id, {
                    ...{ x, y, heading, visible, shape },
                    ...{ wide, long, outline, pen, fill },
                });
                break;
            }
            case "move": {
                const [, turtle, x, y, heading, , , line, color, width] = command;
                const cursor = this.cursors.get(turtle);
                if (!cursor)
                    break;
                if (line) {
                    const from = [cursor.x, cursor.y];
                    this.#add({ kind: "line", id: line, turtle, from, to: [x, y], color, width });
                }
                this.cursors.set(turtle, { ...cursor, x, y, heading });
                break;
            }
            case "fill": {
                const [, id, turtle] = command;
                this.#add({ kind: "fill", id, turtle, points: [], color: "" });
                break;
            }
            case "polygon": {
                const [, id, color, points] = command;
                const item = this.items.findLast((candidate) => candidate.id === id);
                if (item?.kind === "fill") {
                    item.points = points;
                    item.color = color;
                    this.revision += 1;
                }
                break;
            }
            case "dot": {
                const [, id, turtle, x, y, size, color] = command;
                this.#add({ kind: "dot", id, turtle, at: [x, y], size, color });
                break;
            }
            case "text": {
                const [, id, turtle, x, y, text, align, font, size, color] = command;
                this.#add({ kind: "text", id, turtle, at: [x, y], text, align, font, size, color });
                break;
            }
            case "stamp": {
                const [, id, turtle] = command;
                const cursor = this.cursors.get(turtle);
                if (cursor)
                    this.#add({ kind: "stamp", id, turtle, cursor });
                break;
            }
            case "remove": {
                const index = this.items.findLastIndex((item) => item.id === command[1]);
                if (index !== -1) {
                    this.items.splice(index, 1);
                    this.revision += 1;
                }
                break;
            }
            case "clear": {
                const turtle = command[1];
                this.items = turtle ? this.items.filter((item) => item.turtle !== turtle) : [];
                if (!turtle)
                    this.cursors.clear();
                this.revision += 1;
                break;
            }
        }
    }
    #add(item) {
        this.items.push(item);
        if (this.items.length > this.#limit) {
            // Убираем сразу десятую часть, чтобы не перерисовывать всё после каждой новой линии.
            this.items.splice(0, Math.ceil(this.#limit / 10));
            this.revision += 1;
        }
    }
}
