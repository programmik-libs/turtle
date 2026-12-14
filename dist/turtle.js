import { pageWorld } from "./page.js";
let world = pageWorld;
const ids = new WeakMap();
/** Готовая черепашка появляется на поле только с первой командой: без неё поля нет. */
let lazy = false;
let first = null;
/** Подменяет поле, на котором рисуют черепашки. Для тестов: страница там не нужна. */
export function useWorld(next) {
    world = next;
    if (first)
        ids.delete(first);
}
function run(self, name, args) {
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
        if (!lazy)
            ids.set(this, world().create());
    }
    // Движение. Шаги — точки поля, углы в градусах.
    /** Вперёд на distance шагов. */
    forward(distance) {
        run(this, "forward", [distance]);
    }
    fd(distance) {
        run(this, "fd", [distance]);
    }
    /** Назад на distance шагов, не поворачиваясь. */
    back(distance) {
        run(this, "back", [distance]);
    }
    backward(distance) {
        run(this, "backward", [distance]);
    }
    bk(distance) {
        run(this, "bk", [distance]);
    }
    /** Налево, против часовой стрелки. */
    left(angle) {
        run(this, "left", [angle]);
    }
    lt(angle) {
        run(this, "lt", [angle]);
    }
    /** Направо, по часовой стрелке. */
    right(angle) {
        run(this, "right", [angle]);
    }
    rt(angle) {
        run(this, "rt", [angle]);
    }
    /** В точку поля. Середина поля — (0, 0), ось y вверх. */
    goTo(x, y) {
        run(this, "goTo", [x, y]);
    }
    setPosition(x, y) {
        run(this, "setPosition", [x, y]);
    }
    setX(x) {
        run(this, "setX", [x]);
    }
    setY(y) {
        run(this, "setY", [y]);
    }
    /** В середину поля, носом вправо. */
    home() {
        run(this, "home", []);
    }
    /** Повернуться носом в сторону angle: 0 — вправо, 90 — вверх. */
    setHeading(angle) {
        run(this, "setHeading", [angle]);
    }
    /** Круг радиусом radius. Центр слева, а если радиус меньше нуля — справа. */
    circle(radius, extent, steps) {
        run(this, "circle", [radius, extent, steps]);
    }
    speed(speed) {
        return run(this, "speed", [speed]);
    }
    // Где черепашка.
    position() {
        return run(this, "position", []);
    }
    xcor() {
        return run(this, "xcor", []);
    }
    ycor() {
        return run(this, "ycor", []);
    }
    heading() {
        return run(this, "heading", []);
    }
    distance(x, y) {
        return run(this, "distance", [x, y]);
    }
    towards(x, y) {
        return run(this, "towards", [x, y]);
    }
    // Перо.
    /** Опустить перо: черепашка рисует, когда идёт. */
    penDown() {
        run(this, "penDown", []);
    }
    /** Поднять перо: черепашка идёт без линии. */
    penUp() {
        run(this, "penUp", []);
    }
    isDown() {
        return run(this, "isDown", []);
    }
    penSize(width) {
        return run(this, "penSize", [width]);
    }
    width(width) {
        return run(this, "width", [width]);
    }
    penColor(...color) {
        return run(this, "penColor", color);
    }
    fillColor(...color) {
        return run(this, "fillColor", color);
    }
    color(...color) {
        return run(this, "color", color);
    }
    // Закраска, точки, надписи.
    /** Начать закраску: всё, что черепашка обойдёт до endFill(), закрасится. */
    beginFill() {
        run(this, "beginFill", []);
    }
    endFill() {
        run(this, "endFill", []);
    }
    filling() {
        return run(this, "filling", []);
    }
    dot(...args) {
        run(this, "dot", args);
    }
    /** Надпись там, где стоит черепашка. */
    write(text, move, align, font) {
        run(this, "write", [text, move, align, font]);
    }
    /** Отпечаток черепашки. Возвращает его номер для clearStamp(). */
    stamp() {
        return run(this, "stamp", []);
    }
    clearStamp(stamp) {
        run(this, "clearStamp", [stamp]);
    }
    clearStamps() {
        run(this, "clearStamps", []);
    }
    // Как черепашка выглядит.
    showTurtle() {
        run(this, "showTurtle", []);
    }
    hideTurtle() {
        run(this, "hideTurtle", []);
    }
    isVisible() {
        return run(this, "isVisible", []);
    }
    shape(name) {
        return run(this, "shape", [name]);
    }
    shapeSize(wide, long, outline) {
        return run(this, "shapeSize", [wide, long, outline]);
    }
    // Стереть и отменить.
    /** Стирает рисунок этой черепашки, сама она остаётся на месте. */
    clear() {
        run(this, "clear", []);
    }
    /** Стирает рисунок и возвращает черепашку в середину, как в начале. */
    reset() {
        run(this, "reset", []);
    }
    /** Отменяет последнюю команду. */
    undo() {
        run(this, "undo", []);
    }
    bgColor(...color) {
        return run(this, "bgColor", color);
    }
    /** Размер поля в шагах. Сначала 600 на 500. */
    setup(width, height) {
        run(this, "setup", [width, height]);
    }
    tracer(n) {
        return run(this, "tracer", [n]);
    }
    update() {
        run(this, "update", []);
    }
    delay(milliseconds) {
        return run(this, "delay", [milliseconds]);
    }
}
lazy = true;
first = new Turtle();
lazy = false;
Object.defineProperty(first, "Turtle", { value: Turtle });
export const turtle = first;
