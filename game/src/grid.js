// The 5x5 letter grid: creation, adjacency, and the gravity refill that
// drops fresh letters in after a word is woven out.
import { drawLetter } from "./letters.js";

export const GRID_SIZE = 5;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;

/** One tile: its letter and whether it is golden (doubles a word that uses it). */
export function makeCell(letter, golden = false) {
  return { ch: letter, gold: golden };
}

/** A fresh grid of 25 tiles from the RNG, with one golden tile hidden in it. */
export function createGrid(rng) {
  const cells = [];
  for (let i = 0; i < CELL_COUNT; i++) cells.push(makeCell(drawLetter(rng)));
  cells[Math.floor(rng() * CELL_COUNT)].gold = true;
  return cells;
}

/** Row/col of a cell index. */
export function rowOf(i) { return Math.floor(i / GRID_SIZE); }
export function colOf(i) { return i % GRID_SIZE; }

/** All neighbours of a cell (up, down, sideways and diagonal). */
export function neighbors(i) {
  const out = [];
  const r = rowOf(i), c = colOf(i);
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) out.push(nr * GRID_SIZE + nc);
    }
  }
  return out;
}

/** Two cells touch when they are neighbours on the board. */
export function isAdjacent(a, b) {
  return neighbors(a).includes(b);
}

/**
 * Weave out the given cells: tiles above each cleared cell drop down and fresh
 * letters fall in at the top. Keeps exactly one golden tile on the board.
 */
export function clearCells(cells, indices, rng) {
  const cleared = new Set(indices);
  const next = cells.slice();
  for (let col = 0; col < GRID_SIZE; col++) {
    const kept = [];
    for (let row = GRID_SIZE - 1; row >= 0; row--) {
      const i = row * GRID_SIZE + col;
      if (!cleared.has(i)) kept.push(next[i]);
    }
    let row = GRID_SIZE - 1;
    for (const cell of kept) {
      next[row * GRID_SIZE + col] = cell;
      row--;
    }
    while (row >= 0) {
      next[row * GRID_SIZE + col] = makeCell(drawLetter(rng));
      row--;
    }
  }
  if (!next.some((c) => c.gold)) {
    next[Math.floor(rng() * CELL_COUNT)].gold = true;
  }
  return next;
}

/** The word spelled by a path of cell indices. */
export function pathWord(cells, path) {
  return path.map((i) => cells[i].ch).join("");
}
