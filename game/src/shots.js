// Screenshot states: `?shot=start|play|chain|end&seed=7` freezes the game in
// a readable, deterministic moment so the screenshots show the real game —
// the how-to screen, a round in progress, a long chain, and the round over.
// The demo board is hand-built so the chain WEAVE → EARTH → HEART → TIDE is
// really there, tile by tile, and every word is in the dictionary.
import { makeCell } from "./grid.js";

// Rows of the demo board (each word below is an adjacent path on it):
//   WEAVE  (0,0)-(0,4)          EARTH  (0,1)-(0,2)-(1,1)-(1,2)-(1,3)
//   HEART  (1,3)-(2,4)-(2,3)-(2,2)-(1,2)   TIDE  (1,2)-(2,1)-(3,1)-(3,2)
const DEMO_ROWS = ["WEAVE", "SRTHN", "OIRAE", "NDELG", "PUMBO"];

export function demoCells() {
  return DEMO_ROWS.join("").split("").map((ch) => makeCell(ch));
}

const DEMO_PATHS = {
  WEAVE: [0, 1, 2, 3, 4],
  EARTH: [1, 2, 6, 7, 8],
  HEART: [8, 14, 13, 12, 7],
  TIDE: [7, 11, 16, 17],
};

function scoreOf(word, chainLen) {
  // Mirrors scoring.js so the demo states show honest points.
  const values = { A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1, D: 2, G: 2, B: 3, C: 3, M: 3, P: 3, F: 4, H: 4, V: 4, W: 4, Y: 4, K: 5, J: 8, X: 8, Q: 10, Z: 10 };
  const letters = [...word].reduce((s, ch) => s + (values[ch] ?? 1), 0);
  const lenBonus = word.length <= 3 ? 0 : word.length === 4 ? 2 : word.length === 5 ? 5 : word.length === 6 ? 9 : word.length === 7 ? 14 : 20;
  return letters + lenBonus + 5 * chainLen;
}

function applyFound(game, words) {
  game.found = [];
  game.score = 0;
  game.chain = 0;
  for (const word of words) {
    const points = scoreOf(word, game.chain);
    game.found.push({ word, points });
    game.score += points;
    game.chain += 1;
    game.required = word[word.length - 1];
    if (word.length > game.longestWord.length) game.longestWord = word;
  }
  game.bestChain = game.chain;
}

/** Put the game in a frozen demo state. Returns true when `shot` was known. */
export function applyShot(game, shot) {
  game.cells = demoCells();
  game.selected = [];
  if (shot === "start") {
    game.status = "title";
    game.message = "Tap next-door letters to spell a word, then weave it in.";
    game.messageKind = "";
    return true;
  }
  if (shot === "play") {
    applyFound(game, ["WEAVE", "EARTH", "HEART"]);
    game.status = "playing";
    game.timeLeft = 47;
    game.selected = DEMO_PATHS.TIDE.slice(0, 3); // "TID", one tile from TIDE
    game.message = `"TID…" — one more tile makes TIDE. Next word starts with T.`;
    game.messageKind = "";
    return true;
  }
  if (shot === "chain") {
    applyFound(game, ["WEAVE", "EARTH", "HEART", "TIDE"]);
    game.status = "playing";
    game.timeLeft = 33;
    game.message = `"TIDE" woven for 22 points. Next word starts with E — the thread holds at 4.`;
    game.messageKind = "good";
    return true;
  }
  if (shot === "end") {
    applyFound(game, ["WEAVE", "EARTH", "HEART", "TIDE"]);
    game.status = "over";
    game.timeLeft = 0;
    game.message = "Time! The thread is cut.";
    game.messageKind = "";
    return true;
  }
  return false;
}
