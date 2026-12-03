// Input: mouse clicks on tiles plus a full keyboard way to play.
// Arrow keys move a focus cursor around the board; Space picks the focused
// tile, Backspace undoes one tile, Enter weaves the word, Esc clears.
import { tapTile, undoTile, clearSelection, submitWord } from "./game.js";
import { rowOf, colOf, GRID_SIZE } from "./grid.js";

export function attachInput(game, els, onChange) {
  let focus = 12; // centre tile

  function markFocus() {
    document.querySelectorAll(".tile").forEach((t) => t.classList.remove("focused"));
    const tile = document.querySelector(`.tile[data-index="${focus}"]`);
    if (tile) tile.focus();
  }

  function moveFocus(dr, dc) {
    const r = Math.min(GRID_SIZE - 1, Math.max(0, rowOf(focus) + dr));
    const c = Math.min(GRID_SIZE - 1, Math.max(0, colOf(focus) + dc));
    focus = r * GRID_SIZE + c;
    markFocus();
  }

  els.submitBtn.addEventListener("click", () => {
    if (submitWord(game)) onChange(true);
    else onChange(false);
  });
  els.clearBtn.addEventListener("click", () => {
    clearSelection(game);
    onChange(false);
  });

  document.addEventListener("keydown", (event) => {
    if (game.status !== "playing") return;
    if (event.key === "ArrowUp") { moveFocus(-1, 0); event.preventDefault(); }
    else if (event.key === "ArrowDown") { moveFocus(1, 0); event.preventDefault(); }
    else if (event.key === "ArrowLeft") { moveFocus(0, -1); event.preventDefault(); }
    else if (event.key === "ArrowRight") { moveFocus(0, 1); event.preventDefault(); }
    else if (event.key === " " || event.key === "Spacebar") {
      tapTile(game, focus);
      onChange(false);
      event.preventDefault();
    } else if (event.key === "Backspace") {
      undoTile(game);
      onChange(false);
      event.preventDefault();
    } else if (event.key === "Enter") {
      if (submitWord(game)) onChange(true);
      else onChange(false);
      event.preventDefault();
    } else if (event.key === "Escape") {
      clearSelection(game);
      onChange(false);
    }
  });

  return {
    tap(index) {
      focus = index;
      tapTile(game, index);
      onChange(false);
    },
  };
}
