// Scoring: letters pay their face value, long words pay a bonus, and a long
// chain pays more — the chain is where the big points live.
import { letterValue } from "./letters.js";

/** Length bonus: a 3-letter word pays none, an 8-letter word pays 20. */
export function lengthBonus(len) {
  if (len <= 3) return 0;
  if (len === 4) return 2;
  if (len === 5) return 5;
  if (len === 6) return 9;
  if (len === 7) return 14;
  return 20;
}

/**
 * Score one woven word.
 * @param {string} word the word, upper case
 * @param {number} chainLen how many words the chain already holds
 * @param {boolean} usedGold whether the word used a golden tile
 */
export function scoreWord(word, chainLen, usedGold) {
  const letters = [...word].reduce((sum, ch) => sum + letterValue(ch), 0);
  const lenBonus = lengthBonus(word.length);
  const chainBonus = 5 * chainLen;
  const subtotal = letters + lenBonus + chainBonus;
  const total = usedGold ? subtotal * 2 : subtotal;
  return { letters, lenBonus, chainBonus, usedGold, total };
}
