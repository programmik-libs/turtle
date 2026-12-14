/**
 * Черепашка для JavaScript: рисует на странице браузера, как модуль turtle в Python.
 *
 *   import turtle from "@programmik/turtle"
 *
 *   turtle.forward(100)
 *   turtle.left(90)
 *
 * Новая черепашка — new turtle.Turtle(). Ядро без страницы — "@programmik/turtle/core", показ
 * рисунка на своём холсте — "@programmik/turtle/render".
 */
import { turtle } from "./turtle.js";
export { Turtle, turtle } from "./turtle.js";
export default turtle;
