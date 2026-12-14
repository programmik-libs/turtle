/** Похожее слово для подсказки «Может, …?». Как difflib.get_close_matches в Python. */
/**
 * Самое похожее слово из known или null. Слово, которое отличается только регистром или
 * подчёркиваниями (penup и penUp, begin_fill и beginFill), находится первым.
 */
export declare function closest(word: string, known: Iterable<string>, cutoff?: number): string | null;
