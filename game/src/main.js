// Wordloom bootstrap: build the board, wire input, run the clock, and honour
// `?shot=` demo states (frozen, so screenshots are stable).
import { createGame, startRound, submitWord, clearSelection, tick } from "./game.js";
import { buildBoard, render, renderEnd, shakeTiles } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";

const els = {
  grid: document.getElementById("grid"),
  currentWord: document.getElementById("current-word"),
  score: document.getElementById("score"),
  timerText: document.getElementById("timer-text"),
  timerFill: document.getElementById("timer-fill"),
  chainBadge: document.getElementById("chain-badge"),
  requiredLetter: document.getElementById("required-letter"),
  message: document.getElementById("message"),
  thread: document.getElementById("thread"),
  statWords: document.getElementById("stat-words"),
  statLongest: document.getElementById("stat-longest"),
  statChain: document.getElementById("stat-chain"),
  startOverlay: document.getElementById("start-overlay"),
  endOverlay: document.getElementById("end-overlay"),
  endStats: document.getElementById("end-stats"),
  endThread: document.getElementById("end-thread"),
};

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") || "7");
const game = createGame(shot ? seed : undefined);

let best = 0;
try { best = Number(localStorage.getItem("wordloom-best") || "0"); } catch { best = 0; }
document.getElementById("best").textContent = String(best);

const input = attachInput(game, {
  submitBtn: document.getElementById("submit-btn"),
  clearBtn: document.getElementById("clear-btn"),
}, (woven) => {
  if (!woven && game.selected.length > 0) {
    // A refused word: shake the tiles the player picked.
    shakeTiles(game.selected);
  }
  render(game, els);
});
buildBoard(els.grid, (i) => input.tap(i));

function showEnd() {
  renderEnd(game, els);
  els.endOverlay.classList.remove("hidden");
  if (game.score > best) {
    best = game.score;
    try { localStorage.setItem("wordloom-best", String(best)); } catch { /* private mode */ }
    document.getElementById("best").textContent = String(best);
  }
}

document.getElementById("start-btn").addEventListener("click", () => {
  els.startOverlay.classList.add("hidden");
  startRound(game);
  render(game, els);
});
document.getElementById("again-btn").addEventListener("click", () => {
  location.reload();
});

if (shot && applyShot(game, shot)) {
  // Frozen demo state: the overlays match the shot, and the clock does not run.
  if (shot === "start") {
    els.startOverlay.classList.remove("hidden");
    els.endOverlay.classList.add("hidden");
  } else if (shot === "end") {
    els.startOverlay.classList.add("hidden");
    showEnd();
  } else {
    els.startOverlay.classList.add("hidden");
    els.endOverlay.classList.add("hidden");
  }
  render(game, els);
} else {
  render(game, els);
  let last = performance.now();
  let wasPlaying = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.status === "playing") {
      wasPlaying = true;
      tick(game, dt);
      render(game, els);
      if (game.status === "over") showEnd();
    } else if (wasPlaying && game.status === "over") {
      wasPlaying = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
