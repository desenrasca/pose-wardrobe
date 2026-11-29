import wordsJaData from '../../../data/words-ja.json';

export const WORDS_JA = wordsJaData as Record<string, string>;

/**
 * Display label for an English catalogue keyword. The English word stays the
 * internal key/filter value everywhere; this is only for labels shown to the
 * user. Unknown words fall back to the English word itself.
 */
export function wordJa(word: string): string {
    // 'knit top' is a synthetic piece word produced by describeCostume and is
    // not a single entry in the dictionary.
    if (word === 'knit top') return 'ニットトップ';

    return (
        WORDS_JA[word] ??
        word
            .split(' ')
            .map((token) => WORDS_JA[token] ?? token)
            .join(' ')
    );
}
