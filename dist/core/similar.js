/** Похожее слово для подсказки «Может, …?». Как difflib.get_close_matches в Python. */
/** Насколько слова похожи, от 0 до 1: доля общих букв, как ratio() в difflib. */
function similarity(first, second) {
    const total = first.length + second.length;
    if (total === 0)
        return 1;
    // Длина наибольшей общей подпоследовательности.
    let previous = new Array(second.length + 1).fill(0);
    for (const letter of first) {
        const current = [0];
        for (let index = 0; index < second.length; index += 1) {
            current.push(letter === second[index]
                ? previous[index] + 1
                : Math.max(previous[index + 1], current[index]));
        }
        previous = current;
    }
    return (2 * previous[second.length]) / total;
}
/**
 * Самое похожее слово из known или null. Слово, которое отличается только регистром или
 * подчёркиваниями (penup и penUp, begin_fill и beginFill), находится первым.
 */
export function closest(word, known, cutoff = 0.6) {
    if (word.length > 40)
        return null;
    const plain = (text) => text.toLowerCase().replaceAll("_", "");
    let best = null;
    let score = cutoff;
    for (const candidate of known) {
        if (candidate === word)
            continue;
        if (plain(candidate) === plain(word))
            return candidate;
        const value = similarity(word, candidate);
        if (value > score || (value === score && best === null)) {
            best = candidate;
            score = value;
        }
    }
    return best;
}
