import { expect, it } from "vitest";
import type { DrawCommand } from "../src/core/commands.ts";
import { TurtlePlayer } from "../src/render/player.ts";
import { Scene } from "../src/render/scene.ts";

const turtle = (id = 1): DrawCommand => [
  ...(["turtle", id, 0, 0, 0] as const),
  ...([true, "classic", 1, 1, 1, "black", "black"] as const),
];
const move = (x: number, duration: number, line = 10, turn = 0, heading = 0): DrawCommand => [
  ...(["move", 1, x, 0, heading] as const),
  ...([turn, duration, line, "black", 1] as const),
];

it("линия растёт со временем", () => {
  const player = new TurtlePlayer();
  player.add([turtle(), move(100, 200)], 1000);
  expect(player.advance(1050)).toBe(true);
  expect(player.active).toMatchObject({ cursor: { x: 25 }, line: { color: "black" } });
  expect(player.scene.items).toEqual([]);

  expect(player.advance(1200)).toBe(false);
  expect(player.active).toBeNull();
  expect(player.scene.items).toMatchObject([{ kind: "line", from: [0, 0], to: [100, 0] }]);
});

it("движения идут друг за другом, даже если пришли вместе", () => {
  const player = new TurtlePlayer();
  player.add([turtle(), move(100, 100, 10), move(200, 100, 11)], 0);
  player.advance(150);
  expect(player.scene.items).toHaveLength(1);
  expect(player.active?.cursor.x).toBe(150);
});

it("поворот идёт в ту сторону, куда повернули", () => {
  const player = new TurtlePlayer();
  // right(270): по часовой стрелке от 0 до 90.
  player.add([turtle(), move(0, 100, 0, -270, 90)], 0);
  player.advance(0);
  expect(player.active?.cursor.heading).toBe(360);
  player.advance(50);
  expect(player.active?.cursor.heading).toBe(225);
  player.advance(100);
  expect(player.scene.cursors.get(1)?.heading).toBe(90);
});

it("в фоновой вкладке, где нет кадров, очередь не копится", () => {
  const player = new TurtlePlayer();
  player.add([turtle()], 0);
  for (let step = 1; step <= 100; step += 1) player.add([move(step, 10, step)], step * 10);
  expect(player.scene.items).toHaveLength(99);
});

it("reset убирает рисунок и недоигранное движение", () => {
  const player = new TurtlePlayer();
  player.add([turtle(), move(100, 100)], 0);
  expect(player.used).toBe(true);
  player.reset();
  expect(player.used).toBe(false);
  expect(player.advance(1000)).toBe(false);
  expect(player.scene.items).toEqual([]);
});

it("закраска лежит под линиями, нарисованными после begin_fill", () => {
  const scene = new Scene();
  scene.apply(turtle());
  scene.apply(["fill", 5, 1]);
  scene.apply(move(10, 0, 6));
  const before = scene.revision;
  scene.apply(["polygon", 5, "red", [0, 0, 10, 0, 10, 10]]);
  expect(scene.items.map((item) => item.kind)).toEqual(["fill", "line"]);
  expect(scene.items[0]).toMatchObject({ color: "red", points: [0, 0, 10, 0, 10, 10] });
  expect(scene.revision).toBeGreaterThan(before);
});

it("clear стирает рисунок только одной черепашки", () => {
  const scene = new Scene();
  scene.apply(turtle(1));
  scene.apply(turtle(2));
  scene.apply(["dot", 5, 1, 0, 0, 10, "red"]);
  scene.apply(["dot", 6, 2, 0, 0, 10, "blue"]);
  scene.apply(["clear", 1]);
  expect(scene.items.map((item) => item.id)).toEqual([6]);
  expect(scene.cursors.size).toBe(2);
});

it("очень длинный рисунок теряет начало, а не съедает память", () => {
  const scene = new Scene(100);
  scene.apply(turtle());
  for (let step = 1; step <= 1000; step += 1) scene.apply(move(step, 0, step));
  expect(scene.items.length).toBeLessThanOrEqual(100);
  expect(scene.items.at(-1)?.id).toBe(1000);
});

it("показывает рисунок заново: прежнее сразу, новое в движении", () => {
  const player = new TurtlePlayer();
  const commands = [turtle(), move(100, 100, 10), move(200, 100, 11)];
  player.add(commands, 0);
  player.advance(1000);

  player.replay(commands, 2, 5000);
  expect(player.scene.items).toHaveLength(1);
  player.advance(5050);
  expect(player.active?.cursor.x).toBe(150);
  player.advance(5100);
  expect(player.scene.items).toHaveLength(2);

  player.replay(commands.slice(0, 1), 1, 6000);
  expect(player.advance(6000)).toBe(false);
  expect(player.scene.items).toEqual([]);
});
