import { TURTLE_TEXTS } from "./core/texts.js";
import { TurtleError, TurtleWorld } from "./core/world.js";
import { TurtlePainter } from "./render/painter.js";
import { TurtlePlayer } from "./render/player.js";
/** Язык ошибок: как у страницы, иначе как у браузера. Не русский и не казахский — английский. */
function pageLanguage() {
    const page = globalThis.document?.documentElement.lang;
    const tag = (page || globalThis.navigator?.language || "").toLowerCase();
    if (tag.startsWith("ru"))
        return "ru";
    if (tag.startsWith("kk"))
        return "kk";
    return "en";
}
let world = null;
/** Одно поле на страницу, оно появляется с первой черепашкой. */
export function pageWorld() {
    if (typeof document === "undefined") {
        throw new TurtleError(TURTLE_TEXTS[pageLanguage()].noPage);
    }
    world ??= new TurtleWorld(new PageCanvas(), pageLanguage);
    return world;
}
function addCanvas() {
    const canvas = document.createElement("canvas");
    canvas.id = "turtle";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", TURTLE_TEXTS[pageLanguage()].picture);
    canvas.style.display = "block";
    canvas.style.maxWidth = "100%";
    (document.body ?? document.documentElement).append(canvas);
    return canvas;
}
class PageCanvas {
    #element;
    #painter;
    #player = new TurtlePlayer();
    #batch = [];
    #later = false;
    #frame = 0;
    #measuring = null;
    constructor() {
        this.#element = document.querySelector("canvas#turtle") ?? addCanvas();
        this.#painter = new TurtlePainter(this.#element);
        addEventListener("resize", () => this.#paint());
    }
    draw(command) {
        this.#batch.push(command);
        // При tracer(0) программа может так и не позвать update(). Тогда покажем всё, когда она закончит.
        if (!this.#later) {
            this.#later = true;
            setTimeout(() => {
                this.#later = false;
                this.show();
            });
        }
    }
    show() {
        if (this.#batch.length === 0)
            return;
        const batch = this.#batch;
        this.#batch = [];
        this.#player.add(batch, performance.now());
        this.#schedule();
    }
    /** Ждать здесь нельзя: плеер сам проигрывает движения одно за другим. */
    pause() { }
    measure(text, font) {
        this.#measuring ??= document.createElement("canvas").getContext("2d");
        if (!this.#measuring)
            return 0;
        this.#measuring.font = font;
        return this.#measuring.measureText(text).width;
    }
    #schedule() {
        if (this.#frame)
            return;
        this.#frame = requestAnimationFrame((now) => {
            this.#frame = 0;
            const more = this.#player.advance(now);
            this.#paint();
            if (more)
                this.#schedule();
        });
    }
    /** Поле в натуральную величину, а если места меньше — по ширине страницы. */
    #paint() {
        const { scene } = this.#player;
        const room = this.#element.parentElement?.clientWidth || scene.width;
        const width = Math.min(scene.width, room);
        const height = (width * scene.height) / scene.width;
        this.#painter.paint(this.#player, width, height, devicePixelRatio || 1);
    }
}
