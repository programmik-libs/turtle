function polygon(...corners) {
    const path = new Path2D();
    for (const [x, y] of corners)
        path.lineTo(x, y);
    path.closePath();
    return path;
}
function ellipse(x, y, long, wide, angle = 0) {
    const path = new Path2D();
    path.ellipse(x, y, long, wide, angle, 0, 2 * Math.PI);
    return path;
}
/** Части черепашки, смотрящей вправо, снизу вверх. Размер около 20 шагов, как в стандартном модуле. */
const SHAPES = {
    arrow: () => [polygon([0, -10], [0, 10], [10, 0])],
    blank: () => [],
    circle: () => [ellipse(0, 0, 10, 10)],
    classic: () => [polygon([0, 0], [-9, -5], [-7, 0], [-9, 5])],
    square: () => [polygon([-10, -10], [10, -10], [10, 10], [-10, 10])],
    triangle: () => [polygon([-5.77, -10], [-5.77, 10], [11.55, 0])],
    turtle: () => [
        polygon([-7, -2], [-12, 0], [-7, 2]),
        ellipse(6, -7, 4.5, 2.5, -0.9),
        ellipse(6, 7, 4.5, 2.5, 0.9),
        ellipse(-6, -7, 4, 2.2, 0.9),
        ellipse(-6, 7, 4, 2.2, -0.9),
        ellipse(11, 0, 4.5, 3.5),
        // Панцирь
        ellipse(0, 0, 9, 7.5),
    ],
};
const cache = new Map();
export function drawCursor(context, cursor) {
    let parts = cache.get(cursor.shape);
    if (!parts) {
        parts = SHAPES[cursor.shape]?.() ?? [];
        cache.set(cursor.shape, parts);
    }
    context.save();
    context.translate(cursor.x, -cursor.y);
    context.rotate((-cursor.heading * Math.PI) / 180);
    context.scale(cursor.long, cursor.wide);
    context.fillStyle = cursor.fill;
    context.strokeStyle = cursor.pen;
    // Контур не растягивается вместе с формой.
    context.lineWidth = cursor.outline / Math.max(Math.abs(cursor.long), Math.abs(cursor.wide));
    context.lineJoin = "round";
    for (const part of parts) {
        context.fill(part);
        if (cursor.outline > 0)
            context.stroke(part);
    }
    context.restore();
}
