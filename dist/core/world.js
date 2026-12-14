import { closest } from "./similar.js";
import { TURTLE_TEXTS } from "./texts.js";
export const SHAPES = ["arrow", "blank", "circle", "classic", "square", "triangle", "turtle"];
const SPEEDS = { fastest: 0, fast: 10, normal: 6, slow: 3, slowest: 1 };
/** Чтобы подсказать английское название. Вместо ё здесь е. */
const RUSSIAN_COLORS = {
    белый: "white",
    бирюзовый: "turquoise",
    голубой: "skyblue",
    желтый: "yellow",
    зеленый: "green",
    золотой: "gold",
    коричневый: "brown",
    красный: "red",
    оранжевый: "orange",
    розовый: "pink",
    салатовый: "lime",
    серый: "gray",
    синий: "blue",
    сиреневый: "violet",
    фиолетовый: "purple",
    черный: "black",
};
/** Названия цветов CSS, как в turtle.py. */
const COLORS = new Set(`aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
  brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan
  darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta
  darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
  darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey
  dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray
  green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush
  lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
  lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey
  lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
  mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
  mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
  olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip
  peachpuff peru pink plum powderblue purple red rosybrown royalblue saddlebrown salmon sandybrown
  seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue
  tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(/\s+/));
/** Размер поля в шагах черепашки. На экране оно растягивается под размер окна. */
const DEFAULT_SIZE = [600, 500];
/** Сколько шагов черепашки можно отменить. */
const MAX_UNDO = 1000;
/** Дольше двух секунд одно движение не длится. */
const MAX_DURATION = 2000;
/** Ошибка в команде черепашки. type — какой ошибкой её увидит программа, так же её name. */
export class TurtleError extends Error {
    type;
    constructor(message, type = "Error") {
        super(message);
        this.type = type;
        this.name = type;
    }
}
/** Косинус и синус угла в градусах. Для прямых углов точные. */
function direction(angle) {
    const exact = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };
    const radians = (angle * Math.PI) / 180;
    return exact[modulo(angle, 360)] ?? [Math.cos(radians), Math.sin(radians)];
}
/** Остаток как в Python: у положительного делителя он не бывает отрицательным. */
function modulo(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
}
/** Убирает хвосты вроде 99.99999999999999 и минус у нуля. */
function tidy(value) {
    return Math.round(value * 1e9) / 1e9 + 0;
}
/** Значение для сообщения: текст в кавычках, остальное как есть. */
function quote(value) {
    if (typeof value === "string")
        return JSON.stringify(value);
    if (Array.isArray(value))
        return `[${value.map(quote).join(", ")}]`;
    if (typeof value === "object" && value !== null)
        return "{…}";
    return String(value);
}
/** Мир черепашек одного запуска программы: поле и все черепашки на нём. */
export class TurtleWorld {
    canvas;
    #language;
    #screen = null;
    #turtles = new Map();
    #nextId = 1;
    /** language — на каком языке объяснять ошибки. Его спрашивают при каждой ошибке. */
    constructor(canvas, language) {
        this.canvas = canvas;
        this.#language = language;
    }
    get texts() {
        return TURTLE_TEXTS[this.#language()];
    }
    /** Поле появляется вместе с первой черепашкой. */
    get screen() {
        this.#screen ??= new Screen(this);
        return this.#screen;
    }
    newId() {
        return this.#nextId++;
    }
    /** Новая черепашка, возвращает её номер. */
    create() {
        const turtle = new Turtle(this);
        this.#turtles.set(turtle.id, turtle);
        return turtle.id;
    }
    /** Выполняет команду черепашки с номером id. Неизвестной команды здесь не бывает: её не дали. */
    call(id, name, args) {
        const turtle = this.#turtles.get(id);
        if (!turtle || !Object.hasOwn(COMMANDS, name))
            throw new TurtleError(this.texts.notYet(name));
        return COMMANDS[name](turtle, args);
    }
    number(value, command) {
        if (typeof value === "string")
            throw new TurtleError(this.texts.text(command, quote(value)), "TypeError");
        if (value === undefined)
            throw new TurtleError(this.texts.empty(command), "TypeError");
        if (Number.isNaN(value))
            throw new TurtleError(this.texts.notANumber(command), "TypeError");
        if (typeof value !== "number") {
            throw new TurtleError(this.texts.notNumber(command, quote(value)), "TypeError");
        }
        if (!Number.isFinite(value))
            throw new TurtleError(this.texts.tooBig(command));
        return value;
    }
    /** Принимает и goTo(x, y), и goTo([x, y]), и goTo({ x, y }). */
    point(x, y, command) {
        if (y === undefined && typeof x === "object" && x !== null) {
            if (Array.isArray(x) && x.length === 2)
                return this.point(x[0], x[1], command);
            if ("x" in x && "y" in x)
                return this.point(x.x, x.y, command);
        }
        if (y === undefined)
            throw new TurtleError(this.texts.twoNumbers(command), "TypeError");
        return [this.number(x, command), this.number(y, command)];
    }
    /** Превращает название, "#rrggbb" или три числа до 255 в цвет для страницы. */
    color(args) {
        const value = args.length === 1 ? args[0] : args;
        if (typeof value === "string") {
            const name = value.replaceAll(" ", "").toLowerCase();
            const digits = name.slice(1);
            if (COLORS.has(name))
                return name;
            if (name.startsWith("#") && /^([0-9a-f]{3}|[0-9a-f]{6})$/.test(digits)) {
                return digits.length === 6
                    ? name
                    : `#${[...digits].map((digit) => digit + digit).join("")}`;
            }
            const english = RUSSIAN_COLORS[name.replaceAll("ё", "е")];
            const similar = closest(name, COLORS);
            const advice = english
                ? this.texts.inEnglish(quote(english))
                : /[а-яё]/.test(name)
                    ? this.texts.englishNames
                    : similar
                        ? this.texts.maybe(quote(similar))
                        : "";
            throw new TurtleError(this.texts.noColor(quote(value), advice));
        }
        if (!Array.isArray(value) || value.length !== 3) {
            throw new TurtleError(this.texts.colorForm(quote(value)));
        }
        const parts = value.map((part) => this.number(part, "color"));
        if (!parts.every((part) => part >= 0 && part <= 255)) {
            throw new TurtleError(this.texts.colorRange);
        }
        return `#${parts.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`;
    }
    shape(name) {
        if (typeof name === "string" && SHAPES.includes(name))
            return name;
        const similar = closest(String(name), SHAPES);
        throw new TurtleError(this.texts.noShape(quote(name), similar ? this.texts.maybe(quote(similar)) : ""));
    }
}
/** Поле, на котором рисуют черепашки. */
class Screen {
    #world;
    size = [...DEFAULT_SIZE];
    background = "white";
    tracing = 1;
    delay = 10;
    #waiting = 0;
    constructor(world) {
        this.#world = world;
        this.send();
    }
    send() {
        this.#world.canvas.draw(["screen", ...this.size, this.background]);
        this.changed();
    }
    /** Показывает нарисованное. При tracer(n) только каждое n-е изменение, при tracer(0) никогда. */
    changed(duration = 0) {
        if (this.tracing === 1) {
            this.#world.canvas.show();
            if (duration)
                this.#world.canvas.pause(duration);
        }
        else if (this.tracing) {
            this.#waiting += 1;
            if (this.#waiting >= this.tracing)
                this.update();
        }
    }
    update() {
        this.#waiting = 0;
        this.#world.canvas.show();
    }
    tracer(n) {
        if (n === undefined)
            return this.tracing;
        this.tracing = Math.max(0, Math.trunc(this.#world.number(n, "tracer")));
        if (this.tracing)
            this.update();
        return undefined;
    }
    setDelay(delay) {
        if (delay === undefined)
            return this.delay;
        this.delay = Math.max(0, Math.trunc(this.#world.number(delay, "delay")));
        return undefined;
    }
    /** Задаёт размер поля. */
    setup(width, height) {
        const values = [width, height];
        this.size = this.size.map((current, index) => {
            const value = values[index];
            if (value === undefined)
                return current;
            return Math.trunc(Math.min(Math.max(this.#world.number(value, "setup"), 50), 4000));
        });
        this.send();
    }
    bgColor(args) {
        if (args.length === 0)
            return this.background;
        this.background = this.#world.color(args);
        this.send();
        return undefined;
    }
}
class Turtle {
    id;
    #world;
    look = {
        ...{ x: 0, y: 0, heading: 0, down: true, width: 1, pen: "black", fill: "black" },
        ...{ visible: true, shape: "classic", stretch: [1, 1, 1] },
    };
    speed = 3;
    polygon = null;
    polygonItem = 0;
    stamps = [];
    undoList = [];
    /** Больше нуля, пока команда состоит из других: её отменяют целиком. */
    undoDepth = 0;
    constructor(world) {
        this.#world = world;
        // Поле раньше черепашки: иначе страница не знает его размера.
        void world.screen;
        this.id = world.newId();
        this.send();
    }
    get world() {
        return this.#world;
    }
    get screen() {
        return this.#world.screen;
    }
    draw(command) {
        this.#world.canvas.draw(command);
    }
    /** Сообщает странице, где черепашка и как выглядит. */
    send() {
        const { x, y, heading, visible, shape, stretch, pen, fill } = this.look;
        this.draw(["turtle", this.id, x, y, heading, visible, shape, ...stretch, pen, fill]);
        this.screen.changed();
    }
    /** Запоминает состояние перед командой, чтобы её можно было отменить. */
    remember() {
        if (this.undoDepth)
            return;
        const look = { ...this.look, stretch: [...this.look.stretch] };
        const points = this.polygon === null ? null : this.polygon.length;
        this.undoList.push({ look, points, polygonItem: this.polygonItem, items: [] });
        if (this.undoList.length > MAX_UNDO)
            this.undoList.shift();
    }
    /** Номер новой линии, точки или надписи, который undo() сможет убрать. */
    newItem() {
        const item = this.#world.newId();
        this.undoList.at(-1)?.items.push(item);
        return item;
    }
    /** Сколько миллисекунд длится движение. Число кадров считается как в стандартном модуле Python. */
    duration(stepsAtSpeed) {
        const delay = this.screen.delay;
        if (!this.speed)
            return delay * 0.5;
        return Math.min((1 + Math.trunc(stepsAtSpeed)) * delay * 1.5, MAX_DURATION);
    }
    move(x, y, duration) {
        [x, y] = [tidy(x), tidy(y)];
        if (duration === undefined) {
            const distance = Math.hypot(x - this.look.x, y - this.look.y);
            const hop = 3 * 1.1 ** this.speed * this.speed;
            duration = this.duration(hop ? Math.min(distance / hop, MAX_DURATION) : 0);
        }
        this.look.x = x;
        this.look.y = y;
        this.animate(0, duration, this.look.down);
        this.polygon?.push([x, y]);
    }
    turn(degrees) {
        const steps = this.speed ? Math.abs(degrees) / (3 * this.speed) : 0;
        const duration = this.duration(Math.min(steps, MAX_DURATION));
        this.look.heading = modulo(tidy(modulo(this.look.heading + degrees, 360)), 360);
        this.animate(degrees, duration, false);
    }
    animate(turn, duration, line) {
        if (this.screen.tracing !== 1)
            duration = 0;
        const item = line ? this.newItem() : 0;
        const { x, y, heading, pen, width } = this.look;
        this.draw(["move", this.id, x, y, heading, turn, duration, item, pen, width]);
        this.screen.changed(duration);
    }
    forward(distance) {
        this.remember();
        const [cos, sin] = direction(this.look.heading);
        this.move(this.look.x + cos * distance, this.look.y + sin * distance);
    }
    left(angle) {
        this.remember();
        this.turn(angle);
    }
    goTo([x, y]) {
        this.remember();
        this.move(x, y);
    }
    /** Несколько движений как одна команда для undo(). */
    together(action) {
        this.remember();
        this.undoDepth += 1;
        try {
            action();
        }
        finally {
            this.undoDepth -= 1;
        }
    }
    setHeading(angle) {
        this.remember();
        // Поворачиваем в ту сторону, где ближе.
        this.turn(modulo(angle - this.look.heading + 180, 360) - 180);
    }
    circle(radius, extent, steps) {
        const part = extent / 360;
        const count = Math.max(1, Math.trunc(steps ?? 1 + Math.trunc(Math.min(11 + Math.abs(radius) / 6, 59) * Math.abs(part))));
        let angle = (360 * part) / count;
        let length = 2 * radius * Math.sin((angle * Math.PI) / 360);
        if (radius < 0) {
            // Центр справа: идём вперёд, но поворачиваем по часовой стрелке.
            [length, angle] = [-length, -angle];
        }
        this.together(() => {
            const duration = this.duration(0);
            const start = this.look.heading;
            for (let step = 0; step < count; step += 1) {
                // Считаем от начального направления, чтобы ошибки округления не копились.
                this.look.heading = modulo(start + angle * (step + 0.5), 360);
                const [cos, sin] = direction(this.look.heading);
                this.move(this.look.x + cos * length, this.look.y + sin * length, duration);
            }
            this.look.heading = modulo(tidy(modulo(start + angle * count, 360)), 360);
            this.send();
        });
    }
    setLook(change) {
        this.remember();
        Object.assign(this.look, change);
        this.send();
    }
    startPolygon() {
        // Место в стопке занимаем сразу: закраска должна лечь под линии, нарисованные после неё.
        this.polygonItem = this.newItem();
        this.polygon = [[this.look.x, this.look.y]];
        this.draw(["fill", this.polygonItem, this.id]);
    }
    endFill() {
        if (this.polygon === null)
            return;
        this.remember();
        // Отмена endFill() убирает закраску вместе с ней.
        this.undoList.at(-1)?.items.push(this.polygonItem);
        if (this.polygon.length > 2) {
            this.draw(["polygon", this.polygonItem, this.look.fill, this.polygon.flat()]);
        }
        this.polygon = null;
        this.screen.changed();
    }
    dot(size, colors) {
        if (size !== undefined && typeof size !== "number") {
            if (colors.length > 0 && COLORS.has(String(size).toLowerCase())) {
                throw new TurtleError(this.world.texts.dotOrder, "TypeError");
            }
            if (colors.length > 0 || /^\s*\d+\s*$/.test(String(size)))
                this.world.number(size, "dot");
            // dot("red"): размер пропустили.
            colors = [size, ...colors];
            size = undefined;
        }
        const fill = colors.length > 0 ? this.world.color(colors) : this.look.pen;
        const { width } = this.look;
        const diameter = size === undefined ? Math.max(width + 4, width * 2) : size;
        this.remember();
        this.draw(["dot", this.newItem(), this.id, this.look.x, this.look.y, diameter, fill]);
        this.screen.changed();
    }
    write(value, move, align, font) {
        const side = String(align ?? "left").toLowerCase();
        if (side !== "left" && side !== "center" && side !== "right") {
            throw new TurtleError(this.world.texts.align);
        }
        const parts = font === undefined ? [] : Array.isArray(font) ? font : [font];
        const [family = "Arial", size = 8, ...rest] = parts;
        // Размер как в Python: в пунктах, а на странице в пикселях.
        const pixels = (this.world.number(size, "write") * 4) / 3;
        const words = rest.map(String).join(" ").toLowerCase().split(/\s+/);
        const styles = words.filter((word) => word === "bold" || word === "italic");
        const name = String(family).replaceAll('"', "");
        const css = [...styles, `${pixels}px "${name}", sans-serif`].join(" ");
        const text = typeof value === "string" ? value : quote(value);
        this.remember();
        const { x, y, pen } = this.look;
        this.draw(["text", this.newItem(), this.id, x, y, text, side, css, pixels, pen]);
        if (move) {
            const shift = { left: 1, center: 0.5, right: 0 }[side];
            const width = this.world.canvas.measure(text, css) * shift;
            this.undoDepth += 1;
            try {
                this.move(x + width, y);
            }
            finally {
                this.undoDepth -= 1;
            }
        }
        else {
            this.screen.changed();
        }
    }
    stamp() {
        this.remember();
        const item = this.newItem();
        this.stamps.push(item);
        this.draw(["stamp", item, this.id]);
        this.screen.changed();
        return item;
    }
    clearStamp(item) {
        const index = this.stamps.indexOf(item);
        if (index < 0)
            return;
        this.stamps.splice(index, 1);
        this.draw(["remove", item]);
        this.screen.changed();
    }
    undo() {
        const last = this.undoList.pop();
        if (!last)
            return;
        this.look = last.look;
        if (last.points === null)
            this.polygon = null;
        else
            this.polygon?.splice(last.points);
        this.polygonItem = last.polygonItem;
        this.stamps = this.stamps.filter((stamp) => !last.items.includes(stamp));
        for (const item of last.items)
            this.draw(["remove", item]);
        this.send();
    }
    /** Стирает рисунок этой черепашки, сама она остаётся на месте. */
    clear() {
        this.undoList = [];
        this.stamps = [];
        this.polygon = null;
        this.draw(["clear", this.id]);
        this.screen.changed();
    }
}
/** Число из аргументов команды. */
const number = (turtle, value, name) => turtle.world.number(value, name);
function move(name, sign) {
    return (turtle, [distance]) => turtle.forward(sign * number(turtle, distance, name));
}
function turn(name, sign) {
    return (turtle, [angle]) => turtle.left(sign * number(turtle, angle, name));
}
function goTo(name) {
    return (turtle, [x, y]) => turtle.goTo(turtle.world.point(x, y, name));
}
function penDown(down) {
    return (turtle) => {
        if (turtle.look.down !== down) {
            turtle.remember();
            turtle.look.down = down;
        }
    };
}
function penSize(name) {
    return (turtle, [width]) => {
        if (width === undefined)
            return turtle.look.width;
        const value = number(turtle, width, name);
        turtle.remember();
        turtle.look.width = Math.max(0, value);
        return undefined;
    };
}
function visible(shown) {
    return (turtle) => turtle.setLook({ visible: shown });
}
/**
 * Команды черепашки, которые видит JavaScript. Имена из нескольких слов пишутся как принято в
 * JavaScript: penUp, beginFill. Короткие имена — как в Python.
 */
const COMMANDS = {
    forward: move("forward", 1),
    fd: move("fd", 1),
    back: move("back", -1),
    backward: move("backward", -1),
    bk: move("bk", -1),
    left: turn("left", 1),
    lt: turn("lt", 1),
    right: turn("right", -1),
    rt: turn("rt", -1),
    goTo: goTo("goTo"),
    setPosition: goTo("setPosition"),
    setX: (turtle, [x]) => turtle.goTo([number(turtle, x, "setX"), turtle.look.y]),
    setY: (turtle, [y]) => turtle.goTo([turtle.look.x, number(turtle, y, "setY")]),
    home: (turtle) => turtle.together(() => {
        turtle.goTo([0, 0]);
        turtle.setHeading(0);
    }),
    setHeading: (turtle, [angle]) => turtle.setHeading(number(turtle, angle, "setHeading")),
    circle: (turtle, [radius, extent, steps]) => turtle.circle(number(turtle, radius, "circle"), extent === undefined ? 360 : number(turtle, extent, "circle"), steps === undefined ? undefined : number(turtle, steps, "circle")),
    speed: (turtle, [speed]) => {
        if (speed === undefined)
            return turtle.speed;
        if (typeof speed === "string" && speed in SPEEDS) {
            turtle.speed = SPEEDS[speed];
            return undefined;
        }
        const value = number(turtle, speed, "speed");
        turtle.speed = value > 0.5 && value < 10.5 ? Math.round(value) : 0;
        return undefined;
    },
    position: (turtle) => ({ x: turtle.look.x, y: turtle.look.y }),
    xcor: (turtle) => turtle.look.x,
    ycor: (turtle) => turtle.look.y,
    heading: (turtle) => turtle.look.heading,
    distance: (turtle, [x, y]) => {
        const [toX, toY] = turtle.world.point(x, y, "distance");
        return tidy(Math.hypot(toX - turtle.look.x, toY - turtle.look.y));
    },
    towards: (turtle, [x, y]) => {
        const [toX, toY] = turtle.world.point(x, y, "towards");
        const degrees = (Math.atan2(toY - turtle.look.y, toX - turtle.look.x) * 180) / Math.PI;
        return modulo(tidy(modulo(degrees, 360)), 360);
    },
    penDown: penDown(true),
    penUp: penDown(false),
    isDown: (turtle) => turtle.look.down,
    penSize: penSize("penSize"),
    width: penSize("width"),
    penColor: (turtle, args) => {
        if (args.length === 0)
            return turtle.look.pen;
        turtle.setLook({ pen: turtle.world.color(args) });
        return undefined;
    },
    fillColor: (turtle, args) => {
        if (args.length === 0)
            return turtle.look.fill;
        turtle.setLook({ fill: turtle.world.color(args) });
        return undefined;
    },
    color: (turtle, args) => {
        if (args.length === 0)
            return [turtle.look.pen, turtle.look.fill];
        const pen = turtle.world.color(args.length === 2 ? [args[0]] : args);
        const fill = args.length === 2 ? turtle.world.color([args[1]]) : pen;
        turtle.setLook({ pen, fill });
        return undefined;
    },
    beginFill: (turtle) => {
        turtle.remember();
        turtle.startPolygon();
    },
    endFill: (turtle) => turtle.endFill(),
    filling: (turtle) => turtle.polygon !== null,
    dot: (turtle, [size, ...colors]) => turtle.dot(size, colors),
    write: (turtle, [text, move, align, font]) => turtle.write(text, move, align, font),
    stamp: (turtle) => turtle.stamp(),
    clearStamp: (turtle, [item]) => turtle.clearStamp(item),
    clearStamps: (turtle) => {
        for (const item of [...turtle.stamps])
            turtle.clearStamp(item);
    },
    showTurtle: visible(true),
    hideTurtle: visible(false),
    isVisible: (turtle) => turtle.look.visible,
    shape: (turtle, [name]) => {
        if (name === undefined)
            return turtle.look.shape;
        turtle.setLook({ shape: turtle.world.shape(name) });
        return undefined;
    },
    shapeSize: (turtle, [wide, long, outline]) => {
        const [oldWide, oldLong, oldOutline] = turtle.look.stretch;
        if (wide === undefined && long === undefined && outline === undefined) {
            return [oldWide, oldLong, oldOutline];
        }
        const across = wide === undefined ? oldWide : number(turtle, wide, "shapeSize");
        const along = long === undefined
            ? wide === undefined
                ? oldLong
                : across
            : number(turtle, long, "shapeSize");
        const border = outline === undefined ? oldOutline : number(turtle, outline, "shapeSize");
        if (!across || !along)
            throw new TurtleError(turtle.world.texts.shapeSize);
        turtle.setLook({ stretch: [across, along, border] });
        return undefined;
    },
    clear: (turtle) => turtle.clear(),
    reset: (turtle) => {
        turtle.clear();
        turtle.look = {
            ...{ x: 0, y: 0, heading: 0, down: true, width: 1, pen: "black", fill: "black" },
            ...{ visible: true, shape: "classic", stretch: [1, 1, 1] },
        };
        turtle.speed = 3;
        turtle.send();
    },
    undo: (turtle) => turtle.undo(),
    // Поле. Как в модуле turtle Python, его команды есть и у черепашки.
    bgColor: (turtle, args) => turtle.screen.bgColor(args),
    setup: (turtle, [width, height]) => turtle.screen.setup(width, height),
    tracer: (turtle, [n]) => turtle.screen.tracer(n),
    update: (turtle) => turtle.screen.update(),
    delay: (turtle, [delay]) => turtle.screen.setDelay(delay),
};
/** Имена команд черепашки: их получает объект turtle и подсказка при опечатке. */
export const TURTLE_COMMANDS = Object.keys(COMMANDS);
