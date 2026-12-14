/**
 * Сообщения черепашки на русском, казахском и английском. Короткие, для детей 11–14 лет. Казахский
 * и английский — черновики, их проверит носитель языка.
 *
 * Значения в сообщениях уже в кавычках, как в программе: "red". Programmik сам выделяет их и
 * названия команд как код и ставит точку в конце.
 */
export type Language = "ru" | "kk" | "en";

export interface TurtleTexts {
  /** forward("5"): строку не превращаем в число молча. */
  text: (command: string, value: string) => string;
  notNumber: (command: string, value: string) => string;
  /** forward(Number("сто")): NaN — «не число». */
  notANumber: (command: string) => string;
  empty: (command: string) => string;
  tooBig: (command: string) => string;
  noColor: (value: string, advice: string) => string;
  inEnglish: (english: string) => string;
  englishNames: string;
  maybe: (value: string) => string;
  colorForm: (value: string) => string;
  colorRange: string;
  noShape: (name: string, advice: string) => string;
  align: string;
  shapeSize: string;
  dotOrder: string;
  twoNumbers: (command: string) => string;
  notYet: (name: string) => string;
  /** Программа запущена не на странице браузера, например в Node.js. */
  noPage: string;
  /** Подпись холста для программ чтения с экрана. */
  picture: string;
}

const ru: TurtleTexts = {
  text: (command, value) => `${command}: нужно число, а это текст ${value}. Поможет Number()`,
  notNumber: (command, value) => `${command}: нужно число, а не ${value}`,
  notANumber: (command) =>
    `${command}: здесь NaN, то есть «не число». Так бывает, когда Number() получил не цифры`,
  empty: (command) => `${command}: в скобках нужно число`,
  tooBig: (command) => `${command}: слишком большое число`,
  noColor: (value, advice) => `нет такого цвета: ${value}${advice}`,
  inEnglish: (english) => `. По-английски это ${english}`,
  englishNames: '. Названия цветов пишут по-английски, например "red"',
  maybe: (value) => `. Может, ${value}?`,
  colorForm: (value) => `цвет — это название, например "red", или три числа, а не ${value}`,
  colorRange: "числа цвета должны быть от 0 до 255",
  noShape: (name, advice) => `нет такой формы: ${name}${advice}`,
  align: 'write: align может быть "left", "center" или "right"',
  shapeSize: "shapeSize: размер не может быть нулевым",
  dotOrder: "dot: сначала пишут размер, а цвет после запятой",
  twoNumbers: (command) => `${command}: нужны два числа, x и y`,
  notYet: (name) => `команды ${name}() у черепашки пока нет`,
  noPage: "черепашка рисует на странице браузера, а здесь страницы нет",
  picture: "Рисунок черепашки",
};

const kk: TurtleTexts = {
  text: (command, value) => `${command}: сан керек, ал бұл ${value} мәтіні. Number() көмектеседі`,
  notNumber: (command, value) => `${command}: ${value} емес, сан керек`,
  notANumber: (command) =>
    `${command}: мұнда NaN, яғни «сан емес». Бұлай Number() цифр емес мәтін алғанда болады`,
  empty: (command) => `${command}: жақшаның ішінде сан керек`,
  tooBig: (command) => `${command}: сан тым үлкен`,
  noColor: (value, advice) => `мұндай түс жоқ: ${value}${advice}`,
  inEnglish: (english) => `. Ағылшынша бұл ${english}`,
  englishNames: '. Түстердің атауы ағылшынша жазылады, мысалы "red"',
  maybe: (value) => `. Мүмкін, ${value}?`,
  colorForm: (value) => `түс — бұл атау, мысалы "red", немесе үш сан, ал ${value} емес`,
  colorRange: "түстің сандары 0-ден 255-ке дейін болуы керек",
  noShape: (name, advice) => `мұндай пішін жоқ: ${name}${advice}`,
  align: 'write: align тек "left", "center" немесе "right" бола алады',
  shapeSize: "shapeSize: өлшем нөл бола алмайды",
  dotOrder: "dot: алдымен өлшемді, ал түсті үтірден кейін жазады",
  twoNumbers: (command) => `${command}: екі сан керек, x және y`,
  notYet: (name) => `тасбақада ${name}() пәрмені әзірге жоқ`,
  noPage: "тасбақа браузер бетінде сурет салады, ал мұнда бет жоқ",
  picture: "Тасбақаның суреті",
};

const en: TurtleTexts = {
  text: (command, value) =>
    `${command}: needs a number, but this is the text ${value}. Number() can help`,
  notNumber: (command, value) => `${command}: needs a number, not ${value}`,
  notANumber: (command) =>
    `${command}: this is NaN, which means “not a number”. That happens when Number() gets something that isn't digits`,
  empty: (command) => `${command}: put a number in the brackets`,
  tooBig: (command) => `${command}: the number is too big`,
  noColor: (value, advice) => `there's no such colour: ${value}${advice}`,
  inEnglish: (english) => `. In English it's ${english}`,
  englishNames: '. Colour names are written in English, for example "red"',
  maybe: (value) => `. Did you mean ${value}?`,
  colorForm: (value) => `a colour is a name, like "red", or three numbers, not ${value}`,
  colorRange: "colour numbers must be from 0 to 255",
  noShape: (name, advice) => `there's no such shape: ${name}${advice}`,
  align: 'write: align can only be "left", "center" or "right"',
  shapeSize: "shapeSize: the size can't be zero",
  dotOrder: "dot: write the size first and the colour after the comma",
  twoNumbers: (command) => `${command}: needs two numbers, x and y`,
  notYet: (name) => `the turtle doesn't have a ${name}() command yet`,
  noPage: "the turtle draws on a web page, and there's no page here",
  picture: "Turtle drawing",
};

export const TURTLE_TEXTS: Record<Language, TurtleTexts> = { ru, kk, en };
