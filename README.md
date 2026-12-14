# @programmik/turtle

Черепашка для JavaScript. Рисует на странице браузера, как модуль `turtle` в Python: те же команды, то же поле, те же углы. Её сделали для курса JavaScript в [Programmik](https://programmik.com), среде, где дети 11–14 лет учатся программировать. Программы из курса работают и на любой своей странице.

[English below](#english)

## Как подключить

Пакет раздаётся прямо с GitHub, версия — тег вида `v0.1.0`. В npm его пока нет. Если там появится `@programmik/turtle`, это не наш пакет, пока об этом не написано здесь.

Прямо на странице, без установки, через jsDelivr:

```html
<script type="module">
  import turtle from "https://cdn.jsdelivr.net/gh/programmik-libs/turtle@v0.1.0/dist/index.js"

  turtle.forward(100)
  turtle.left(90)
  turtle.forward(100)
</script>
```

В проект со сборщиком, например Vite. Подойдут npm, pnpm и yarn:

```
npm install github:programmik-libs/turtle#v0.1.0
```

Пакет встанет под своим именем, и программа пишет как обычно:

```js
import turtle from "@programmik/turtle"
```

Черепашка рисует на `<canvas id="turtle">`, если такой есть на странице. Если нет, она добавляет свой холст в конец страницы. Поле 600 на 500 шагов, середина — точка (0, 0), ось y идёт вверх. Если страница уже, поле уменьшается по её ширине.

Программа выполняется сразу, а рисунок проигрывается следом, движение за движением. Скорость задаёт `turtle.speed()`, без движения рисует `turtle.speed(0)`.

## Несколько черепашек

```js
import turtle from "@programmik/turtle"

let bob = new turtle.Turtle()
bob.color("blue")
bob.left(90)
bob.forward(80)

turtle.forward(80)
```

Так же в Python пишут `turtle.Turtle()`. Класс можно взять и отдельно: `import { Turtle } from "@programmik/turtle"`.

## Команды

Короткие названия те же, что в Python. Длинные пишутся слитно, с большой буквы внутри, как принято в JavaScript: `penup()` в Python — `penUp()` здесь.

| Что делает | Команды |
| --- | --- |
| Идёт и поворачивает | `forward`, `fd`, `back`, `backward`, `bk`, `left`, `lt`, `right`, `rt`, `goTo`, `setPosition`, `setX`, `setY`, `setHeading`, `home`, `circle`, `speed` |
| Говорит, где она | `position`, `xcor`, `ycor`, `heading`, `distance`, `towards` |
| Перо и цвет | `penUp`, `penDown`, `isDown`, `penSize`, `width`, `penColor`, `fillColor`, `color` |
| Закраска, точки, надписи | `beginFill`, `endFill`, `filling`, `dot`, `write`, `stamp`, `clearStamp`, `clearStamps` |
| Как выглядит | `shape`, `shapeSize`, `showTurtle`, `hideTurtle`, `isVisible` |
| Стирает и отменяет | `clear`, `reset`, `undo` |
| Поле | `bgColor`, `setup`, `tracer`, `update`, `delay` |

Цвет — название по-английски (`"red"`), `"#rrggbb"` или три числа от 0 до 255. Формы: `"arrow"`, `"blank"`, `"circle"`, `"classic"`, `"square"`, `"triangle"`, `"turtle"`.

Чего пока нет: событий мыши и клавиш (`onclick`, `onkey`), таймеров (`ontimer`), вопросов в окне (`textinput`, `numinput`) и `Screen()`. Ждать на странице черепашка не умеет, поэтому `mainloop()` и `done()` не нужны.

## Ошибки

Если команда получила не то, черепашка объясняет, что не так: `forward: нужно число, а это текст "50". Поможет Number()`. Объяснения есть на русском, казахском и английском. Язык берётся из `<html lang>` страницы, а если его нет — из настроек браузера.

## Для своего холста и других потоков

- `@programmik/turtle/core` — ядро без страницы: `TurtleWorld` выполняет команды и отдаёт команды рисования туда, куда скажут.
- `@programmik/turtle/render` — показ этих команд на canvas: сцена, проигрывание во времени, рисование.

Programmik запускает программы детей в отдельном потоке, без доступа к сети. Там строка `import turtle from "@programmik/turtle"` подключает ту же версию пакета, встроенную в приложение. Команды выполняет то же ядро, рисует та же часть `render`.

## Разработка

```
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Пример страницы — `examples/index.html`: соберите пакет и откройте папку через любой локальный сервер.

Собранный `dist/` лежит в репозитории, потому что пакет ставят прямо отсюда. После правки в `src/` запустите `pnpm build` и закоммитьте `dist/` вместе с ней: проверка на GitHub пересобирает его и падает, если он не совпал. Новая версия — это версия в `package.json` и тег `vX.Y.Z` с тем же номером. Об уязвимостях — см. `SECURITY.md`.

## Лицензия

Apache-2.0, см. `LICENSE`.

---

## English

Turtle graphics for JavaScript in the browser, like Python's `turtle`: the same commands, the same field, the same angles. Made for the JavaScript course in [Programmik](https://programmik.com), where kids aged 11–14 learn to code.

```html
<script type="module">
  import turtle from "https://cdn.jsdelivr.net/gh/programmik-libs/turtle@v0.1.0/dist/index.js"

  turtle.forward(100)
  turtle.left(90)
  turtle.forward(100)
</script>
```

Or, with any bundler, `npm install github:programmik-libs/turtle#v0.1.0` (pnpm and yarn work too) and `import turtle from "@programmik/turtle"`.

The package is served straight from GitHub: a version is a tag like `v0.1.0`. It isn't on npm yet. If `@programmik/turtle` shows up on npm, it isn't ours unless this page says so.

- The turtle draws on `<canvas id="turtle">` if the page has one, otherwise it adds its own canvas at the end of the page. The field is 600 by 500 steps, (0, 0) is the centre, and y goes up.
- The program runs at once, and the drawing plays back move by move. `turtle.speed(0)` draws without movement.
- A new turtle is `new turtle.Turtle()`, just like `turtle.Turtle()` in Python, or `import { Turtle } from "@programmik/turtle"`.
- Short command names are the same as in Python. Longer ones use camelCase: `penUp()`, `beginFill()`, `bgColor()`. Mouse and key events, timers, `textinput`, `numinput` and `Screen()` aren't there yet.
- Errors are explained in Russian, Kazakh or English, following `<html lang>` or the browser language.
- `@programmik/turtle/core` runs the turtles without a page. `@programmik/turtle/render` shows their drawing on any canvas.

Licensed under Apache-2.0.
