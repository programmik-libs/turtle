/** Черепашка для программ на поле без страницы: команды уходят в сцену, как на холст. */
import { beforeEach, describe, expect, it } from "vitest";
import {
  TURTLE_COMMANDS,
  TURTLE_TEXTS,
  TurtleError,
  TurtleWorld,
  type DrawCommand,
  type Language,
} from "../src/core/index.ts";
import defaultTurtle, { Turtle, turtle } from "../src/index.ts";
import { pageWorld } from "../src/page.ts";
import { Scene } from "../src/render/index.ts";
import { useWorld } from "../src/turtle.ts";

let drawn: DrawCommand[];
let language: Language;

beforeEach(() => {
  drawn = [];
  language = "ru";
  const world = new TurtleWorld(
    {
      draw: (command) => drawn.push(command),
      show: () => {},
      pause: () => {},
      measure: (text) => text.length * 10,
    },
    () => language,
  );
  useWorld(() => world);
});

/** Что видно на поле после всех команд. */
function scene(): Scene {
  const result = new Scene();
  for (const command of drawn) result.apply(command);
  return result;
}

function lines() {
  return scene().items.flatMap((item) => (item.kind === "line" ? [item.to] : []));
}

describe("готовая черепашка", () => {
  it("рисует квадрат", () => {
    for (let i = 0; i < 4; i++) {
      turtle.forward(100);
      turtle.left(90);
    }
    expect(lines()).toEqual([
      [100, 0],
      [100, 100],
      [0, 100],
      [0, 0],
    ]);
  });

  it("появляется на поле только с первой командой", () => {
    expect(drawn).toEqual([]);
    turtle.shape("turtle");
    expect(drawn.map((command) => command[0])).toEqual(["screen", "turtle", "turtle"]);
  });

  it("одна и та же при любом импорте", () => {
    expect(defaultTurtle).toBe(turtle);
    expect(turtle).toBeInstanceOf(Turtle);
    expect(turtle.Turtle).toBe(Turtle);
  });

  it("отвечает, где она и какая", () => {
    turtle.goTo(30, 40);
    turtle.color("red", "yellow");
    expect(turtle.position()).toEqual({ x: 30, y: 40 });
    expect(turtle.distance(0, 0)).toBe(50);
    expect(turtle.distance([30, 0])).toBe(40);
    expect(turtle.isDown()).toBe(true);
    expect(turtle.color()).toEqual(["red", "yellow"]);
    expect(turtle.penSize()).toBe(1);
  });

  it("закрашивает, ставит точки и меняет поле", () => {
    turtle.color("red", "yellow");
    turtle.beginFill();
    turtle.circle(50);
    turtle.endFill();
    turtle.dot(20, "blue");
    turtle.bgColor("#abc");
    const result = scene();
    expect(result.background).toBe("#aabbcc");
    expect(result.items[0]).toMatchObject({ kind: "fill", color: "yellow" });
    expect(result.items.at(-1)).toMatchObject({ kind: "dot", color: "blue", size: 20 });
  });
});

describe("new turtle.Turtle()", () => {
  it("рисует своё, а готовая черепашка — своё", () => {
    const bob = new turtle.Turtle();
    bob.left(90);
    bob.forward(20);
    turtle.forward(10);
    expect(lines()).toEqual([
      [0, 20],
      [10, 0],
    ]);
  });

  it("появляется на поле сразу", () => {
    new Turtle();
    expect(drawn.map((command) => command[0])).toEqual(["screen", "turtle"]);
  });
});

it("у черепашки есть все команды ядра и только они", () => {
  const methods = Object.getOwnPropertyNames(Turtle.prototype).filter(
    (name) => name !== "constructor",
  );
  expect(methods.sort()).toEqual([...TURTLE_COMMANDS].sort());
});

describe("ошибки", () => {
  it.each([
    [() => turtle.forward("50" as never), "TypeError", 'forward: нужно число, а это текст "50"'],
    [() => turtle.forward(undefined as never), "TypeError", "forward: в скобках нужно число"],
    [() => turtle.color("gren"), "Error", 'нет такого цвета: "gren". Может, "green"?'],
    [() => turtle.color("красный"), "Error", 'нет такого цвета: "красный". По-английски это "red"'],
    [() => turtle.shape("turtel"), "Error", 'нет такой формы: "turtel". Может, "turtle"?'],
    [() => turtle.dot("red" as never, 10), "TypeError", "dot: сначала пишут размер"],
  ])("%#", (command, name, message) => {
    let error: unknown;
    try {
      command();
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(TurtleError);
    expect((error as Error).name).toBe(name);
    expect((error as Error).message).toContain(message);
  });

  it.each<[Language, string]>([
    ["kk", "forward: сан керек"],
    ["en", "forward: needs a number"],
  ])("на языке %s", (next, message) => {
    language = next;
    expect(() => turtle.forward("50" as never)).toThrow(message);
  });

  it("сообщения есть на всех языках", () => {
    const keys = Object.keys(TURTLE_TEXTS.ru).sort();
    expect(Object.keys(TURTLE_TEXTS.kk).sort()).toEqual(keys);
    expect(Object.keys(TURTLE_TEXTS.en).sort()).toEqual(keys);
  });
});

it("без страницы браузера объясняет, что рисовать негде", () => {
  expect(() => pageWorld()).toThrow(TurtleError);
  const messages = Object.values(TURTLE_TEXTS).map((texts) => texts.noPage);
  try {
    pageWorld();
  } catch (error) {
    expect(messages).toContain((error as Error).message);
  }
});
