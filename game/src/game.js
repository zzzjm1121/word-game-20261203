// Wordloom game state: a pure state machine with no DOM in it, so the rules
// can be tested on their own. The twist lives here: `required` holds the
// letter the next word must start with — the last letter of the last word.
import { createGrid, clearCells, isAdjacent, pathWord } from "./grid.js";
import { isWord } from "./words.js";
import { scoreWord } from "./scoring.js";
import { mulberry32 } from "./letters.js";

export const ROUND_SECONDS = 120;
export const MIN_WORD = 3;

/** A new round. `seed` makes the opening grid reproducible; omit it for a fresh shuffle. */
export function createGame(seed) {
  const rng = seed === undefined ? mulberry32((Math.random() * 0xffffffff) >>> 0) : mulberry32(seed);
  return {
    rng,
    cells: createGrid(rng),
    selected: [],
    found: [], // [{word, points}]
    chain: 0,
    bestChain: 0,
    required: null, // letter the next word must start with (null = any letter)
    score: 0,
    timeLeft: ROUND_SECONDS,
    status: "title", // title | playing | over
    message: "Tap next-door letters to spell a word, then weave it in.",
    messageKind: "",
    longestWord: "",
  };
}

/** The word the current selection spells, upper case. */
export function currentWord(game) {
  return pathWord(game.cells, game.selected);
}

/** Can this tile join the selection? First tile: any. Later tiles: a fresh neighbour. */
export function canSelect(game, index) {
  if (game.selected.includes(index)) return false;
  if (game.selected.length === 0) return true;
  return isAdjacent(game.selected[game.selected.length - 1], index);
}

/** Tap a tile: select it, or un-select it when it is the last one picked. */
export function tapTile(game, index) {
  if (game.status !== "playing") return;
  const last = game.selected[game.selected.length - 1];
  if (last === index) {
    game.selected.pop();
    return;
  }
  if (canSelect(game, index)) game.selected.push(index);
}

/** Drop the last tile from the selection. */
export function undoTile(game) {
  game.selected.pop();
}

/** Clear the whole selection. */
export function clearSelection(game) {
  game.selected = [];
}

function setMessage(game, text, kind) {
  game.message = text;
  game.messageKind = kind;
}

/**
 * Weave the selected word in. Returns true when a word was scored.
 * Refusals explain themselves: too short, not in the dictionary, or the
 * chain rule (it must start with the required letter).
 */
export function submitWord(game) {
  if (game.status !== "playing") return false;
  const word = currentWord(game);
  if (word.length < MIN_WORD) {
    setMessage(game, `"${word || "…"}" is too short — words need ${MIN_WORD} or more letters.`, "bad");
    return false;
  }
  if (game.required && word[0] !== game.required) {
    setMessage(game, `The thread needs a word starting with ${game.required} — "${word}" starts with ${word[0]}.`, "bad");
    return false;
  }
  if (!isWord(word.toLowerCase())) {
    setMessage(game, `"${word}" is not in the loom's dictionary. Try another path.`, "bad");
    return false;
  }
  const usedGold = game.selected.some((i) => game.cells[i].gold);
  const scored = scoreWord(word, game.chain, usedGold);
  game.cells = clearCells(game.cells, game.selected, game.rng);
  game.selected = [];
  game.found.push({ word, points: scored.total });
  game.chain += 1;
  game.bestChain = Math.max(game.bestChain, game.chain);
  game.score += scored.total;
  game.required = word[word.length - 1];
  if (word.length > game.longestWord.length) game.longestWord = word;
  const goldNote = usedGold ? " Golden tile — doubled!" : "";
  setMessage(game, `"${word}" woven for ${scored.total} points.${goldNote} Next word starts with ${game.required}.`, "good");
  return true;
}

/** Count the clock down; the round ends at zero. */
export function tick(game, dtSeconds) {
  if (game.status !== "playing") return;
  game.timeLeft = Math.max(0, game.timeLeft - dtSeconds);
  if (game.timeLeft === 0) {
    game.status = "over";
    game.selected = [];
    setMessage(game, "Time! The thread is cut.", "");
  }
}

/** Start the round from the title screen. */
export function startRound(game) {
  game.status = "playing";
  setMessage(game, "Any letter starts the chain — weave your first word.", "");
}

/** "MM:SS" for the clock. */
export function clockText(game) {
  const total = Math.ceil(game.timeLeft);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
