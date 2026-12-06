// Word Alchemy — input: the mouse and the keyboard, both driving the same
// game. Click a tile or move the focus ring with the arrow keys and pick
// with Enter or Space. H asks for a hint, R restarts, Esc opens the
// how-to-play panel (which pauses the clock).

import { selectFragment, useHint } from './state.js';

const COLUMNS = 6; // the tile table is six tiles wide

// Wire the keyboard to a game object and a render callback.
export function mountKeyboard(game, render, actions) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        actions.start();
      }
      return;
    }
    if (game.screen === 'win' || game.screen === 'lose') {
      if (key === 'Enter' || key === ' ' || key === 'r' || key === 'R') {
        event.preventDefault();
        actions.start();
      }
      return;
    }
    // In play.
    if (key === 'Escape') {
      actions.toggleHowto();
      return;
    }
    if (game.paused) return;
    if (key === 'h' || key === 'H') {
      useHint(game);
      render(game);
      return;
    }
    if (key === 'r' || key === 'R') {
      actions.start();
      return;
    }
    const count = game.tiles.length;
    if (key === 'ArrowLeft') {
      event.preventDefault();
      game.focus = (game.focus - 1 + count) % count;
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      game.focus = (game.focus + 1) % count;
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      game.focus = (game.focus - COLUMNS + count) % count;
    } else if (key === 'ArrowDown') {
      event.preventDefault();
      game.focus = (game.focus + COLUMNS) % count;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      selectFragment(game, game.tiles[game.focus]);
    } else {
      return;
    }
    render(game);
  });
}
