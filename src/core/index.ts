/**
 * Ядро черепашки без страницы: поле, черепашки, команды и объяснения ошибок. Рисунок уходит в
 * Canvas, который даёт тот, кто создаёт TurtleWorld. Так Programmik запускает черепашку в своём
 * потоке, а проверка задач — в скрытой сцене.
 */
export { SHAPES, TURTLE_COMMANDS, TurtleError, TurtleWorld, type Canvas } from "./world.ts";
export type { DrawCommand, MoveCommand } from "./commands.ts";
export { TURTLE_TEXTS, type Language, type TurtleTexts } from "./texts.ts";
