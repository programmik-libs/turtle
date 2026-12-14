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
export declare const TURTLE_TEXTS: Record<Language, TurtleTexts>;
