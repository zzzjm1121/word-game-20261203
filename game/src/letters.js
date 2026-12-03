// Letter values and the weighted letter bag Wordloom draws its grid from.
// Common letters are worth 1; rare letters pay more, so ending a word on a
// friendly letter is both easier and cheaper than ending on a rare one.
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// How often each letter shows up in the bag (vowels are plentiful on purpose:
// a grid starved of vowels is no fun to play on).
const BAG = [
  ["E", 12], ["A", 9], ["I", 9], ["O", 8], ["N", 6], ["R", 6], ["T", 6],
  ["L", 4], ["S", 4], ["U", 4], ["D", 4], ["G", 3],
  ["B", 2], ["C", 2], ["M", 2], ["P", 2], ["F", 2], ["H", 2], ["V", 2], ["W", 2], ["Y", 2],
  ["K", 1], ["J", 1], ["X", 1], ["Q", 1], ["Z", 1],
];

export const BAG_LETTERS = BAG.flatMap(([ch, n]) => Array(n).fill(ch));

/** Small deterministic RNG (mulberry32) so screenshot states play the same every time. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw one letter from the weighted bag with the given RNG. */
export function drawLetter(rng) {
  return BAG_LETTERS[Math.floor(rng() * BAG_LETTERS.length)];
}

/** Points a single letter is worth. */
export function letterValue(ch) {
  return LETTER_VALUES[ch] ?? 1;
}
