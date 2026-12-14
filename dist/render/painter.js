import { drawCursor } from "./shapes.js";
/**
 * Рисует сцену на canvas. Готовый рисунок хранится на отдельном слое, и в каждом кадре на него
 * добавляется только новое. Черепашки рисуются поверх.
 */
export class TurtlePainter {
    #canvas;
    #context;
    #layer = document.createElement("canvas");
    #layerContext;
    /** Сколько элементов какой версии какой сцены уже на слое. */
    #painted = null;
    constructor(canvas) {
        this.#canvas = canvas;
        this.#context = canvas.getContext("2d");
        this.#layerContext = this.#layer.getContext("2d");
    }
    /** boxWidth и boxHeight — место на странице в пикселях CSS, поле вписывается в него целиком. */
    paint(player, boxWidth, boxHeight, pixelRatio) {
        const { scene, active } = player;
        const fit = Math.min(boxWidth / scene.width, boxHeight / scene.height);
        if (!(fit > 0))
            return;
        this.#resize(scene.width * fit, scene.height * fit, pixelRatio);
        const scale = this.#canvas.width / scene.width;
        this.#updateLayer(scene, scale);
        const context = this.#context;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(this.#layer, 0, 0);
        center(context, scale);
        if (active?.line) {
            const start = scene.cursors.get(active.turtle);
            strokeStyle(context, active.line.color, active.line.width);
            context.beginPath();
            context.moveTo(start.x, -start.y);
            context.lineTo(active.cursor.x, -active.cursor.y);
            context.stroke();
        }
        for (const [turtle, cursor] of scene.cursors) {
            if (cursor.visible)
                drawCursor(context, active?.turtle === turtle ? active.cursor : cursor);
        }
    }
    #resize(cssWidth, cssHeight, pixelRatio) {
        const width = Math.max(1, Math.round(cssWidth * pixelRatio));
        const height = Math.max(1, Math.round(cssHeight * pixelRatio));
        if (this.#canvas.width === width && this.#canvas.height === height)
            return;
        for (const canvas of [this.#canvas, this.#layer]) {
            canvas.width = width;
            canvas.height = height;
        }
        this.#canvas.style.width = `${cssWidth}px`;
        this.#canvas.style.height = `${cssHeight}px`;
        this.#painted = null;
    }
    #updateLayer(scene, scale) {
        const context = this.#layerContext;
        const painted = this.#painted;
        let from = 0;
        if (painted?.scene === scene && painted.revision === scene.revision) {
            from = painted.count;
        }
        else {
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.fillStyle = scene.background;
            context.fillRect(0, 0, this.#layer.width, this.#layer.height);
        }
        center(context, scale);
        drawItems(context, scene.items, from);
        this.#painted = { scene, revision: scene.revision, count: scene.items.length };
    }
}
/** Рисует на canvas готовый рисунок: только часть поля view, scale пикселей в шаге. */
export function paintDrawing(canvas, drawing, view, scale, pixelRatio) {
    canvas.width = Math.round((view.right - view.left) * scale * pixelRatio);
    canvas.height = Math.round((view.top - view.bottom) * scale * pixelRatio);
    const context = canvas.getContext("2d");
    context.fillStyle = drawing.background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const zoom = scale * pixelRatio;
    context.setTransform(zoom, 0, 0, zoom, -view.left * zoom, view.top * zoom);
    // В уменьшенном рисунке тонкие линии почти не видны.
    drawItems(context, drawing.items, 0, 1.5 / scale);
}
/** Ставит начало координат в центр поля. Ось y у canvas вниз, поэтому дальше везде -y. */
function center(context, scale) {
    const { width, height } = context.canvas;
    context.setTransform(scale, 0, 0, scale, width / 2, height / 2);
}
function strokeStyle(context, color, width) {
    context.strokeStyle = color;
    // Canvas не принимает нулевую толщину и оставил бы прошлую.
    context.lineWidth = width || 0.01;
    context.lineCap = "round";
    context.lineJoin = "round";
}
function drawItems(context, items, from, thinnest = 0) {
    for (let index = from; index < items.length; index += 1) {
        const item = items[index];
        switch (item.kind) {
            case "line": {
                // Соседние линии одного вида рисуем одним контуром: так в разы быстрее.
                strokeStyle(context, item.color, Math.max(item.width, thinnest));
                context.beginPath();
                context.moveTo(item.from[0], -item.from[1]);
                context.lineTo(item.to[0], -item.to[1]);
                let last = item;
                for (;;) {
                    const next = items[index + 1];
                    if (next?.kind !== "line" || next.color !== item.color || next.width !== item.width)
                        break;
                    if (next.from[0] !== last.to[0] || next.from[1] !== last.to[1]) {
                        context.moveTo(next.from[0], -next.from[1]);
                    }
                    context.lineTo(next.to[0], -next.to[1]);
                    last = next;
                    index += 1;
                }
                context.stroke();
                break;
            }
            case "fill":
                if (item.points.length === 0)
                    break;
                context.beginPath();
                for (let point = 0; point < item.points.length; point += 2) {
                    context.lineTo(item.points[point], -item.points[point + 1]);
                }
                context.fillStyle = item.color;
                // Как в Tk на Windows и Linux: у звезды с самопересечением середина пустая.
                context.fill("evenodd");
                break;
            case "dot":
                context.beginPath();
                context.arc(item.at[0], -item.at[1], Math.max(0, item.size / 2), 0, 2 * Math.PI);
                context.fillStyle = item.color;
                context.fill();
                break;
            case "text": {
                context.font = item.font;
                context.textAlign = item.align;
                context.textBaseline = "bottom";
                context.fillStyle = item.color;
                const lines = item.text.split("\n");
                lines.forEach((line, row) => {
                    const above = (lines.length - 1 - row) * item.size * 1.2;
                    context.fillText(line, item.at[0], -item.at[1] - above);
                });
                break;
            }
            case "stamp":
                drawCursor(context, item.cursor);
                break;
        }
    }
}
