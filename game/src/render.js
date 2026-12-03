// Rendering: turns game state into DOM. Kept apart from the rules so the
// board is always a plain picture of the state (and of nothing else).
import { currentWord, clockText } from "./game.js";

let tiles = [];

/** Build the 25 tile buttons once and wire their clicks to `onTap`. */
export function buildBoard(gridEl, onTap) {
  gridEl.innerHTML = "";
  tiles = [];
  for (let i = 0; i < 25; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.dataset.index = String(i);
    btn.addEventListener("click", () => onTap(i));
    gridEl.appendChild(btn);
    tiles.push(btn);
  }
}

/** Paint every dynamic piece of the page from the game state. */
export function render(game, els) {
  for (let i = 0; i < 25; i++) {
    const tile = tiles[i];
    const cell = game.cells[i];
    tile.textContent = cell.ch;
    tile.classList.toggle("golden", cell.gold);
    tile.classList.toggle("selected", game.selected.includes(i));
  }
  const word = currentWord(game);
  els.currentWord.textContent = word || " ";
  els.score.textContent = String(game.score);
  els.timerText.textContent = clockText(game);
  els.timerFill.style.width = `${(game.timeLeft / 120) * 100}%`;
  els.timerFill.classList.toggle("low", game.timeLeft <= 15);
  els.chainBadge.textContent = `chain ${game.chain}`;
  els.requiredLetter.textContent = game.required ?? "ANY";
  els.message.textContent = game.message;
  els.message.className = game.messageKind;
  els.message.id = "message";
  els.statWords.textContent = String(game.found.length);
  els.statLongest.textContent = game.longestWord || "—";
  els.statChain.textContent = String(game.bestChain);
  els.thread.innerHTML = "";
  if (game.found.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Nothing woven yet — your first word starts the thread.";
    els.thread.appendChild(li);
  } else {
    for (const entry of game.found) {
      const li = document.createElement("li");
      const w = document.createElement("span");
      w.textContent = entry.word;
      const p = document.createElement("span");
      p.className = "pts";
      p.textContent = `+${entry.points}`;
      li.appendChild(w);
      li.appendChild(p);
      els.thread.appendChild(li);
    }
  }
}

/** Shake the tiles of a refused word so the "no" is visible, not just read. */
export function shakeTiles(indices) {
  for (const i of indices) {
    const tile = tiles[i];
    tile.classList.remove("shake");
    void tile.offsetWidth;
    tile.classList.add("shake");
  }
}

/** Fill the end-of-round overlay from the finished game. */
export function renderEnd(game, els) {
  els.endStats.innerHTML =
    `Final score: <b>${game.score}</b><br>` +
    `Words woven: <b>${game.found.length}</b> &nbsp;·&nbsp; Best chain: <b>${game.bestChain}</b><br>` +
    `Longest word: <b>${game.longestWord || "—"}</b>`;
  els.endThread.innerHTML = "";
  for (const entry of game.found) {
    const li = document.createElement("li");
    li.textContent = `${entry.word}  (+${entry.points})`;
    els.endThread.appendChild(li);
  }
}
