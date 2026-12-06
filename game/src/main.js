// Word Alchemy — entrypoint: builds the game, wires the mouse and the
// keyboard to it, runs the clock, and reaches the ?shot= states the maker
// uses for the entry's screenshots. The game object is never replaced, only
// reset in place, so every handler keeps pointing at it.

import { createGame, selectFragment, tick, useHint } from './state.js';
import { buildTiles, mount, render } from './render.js';
import { mountKeyboard } from './input.js';
import { runShot } from './shots.js';

function seedFromUrl() {
  const s = new URLSearchParams(location.search).get('seed');
  return s === null ? undefined : Number(s) || 0;
}

function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot');
}

const game = createGame(seedFromUrl());

function startGame() {
  Object.assign(game, createGame(seedFromUrl()));
  game.screen = 'play';
  buildTiles(game.tiles);
  render(game);
}

const actions = {
  start: startGame,
  title() {
    game.screen = 'title';
    game.paused = false;
    game.showHowto = false;
    render(game);
  },
  hint() {
    useHint(game);
    render(game);
  },
  howto() {
    game.showHowto = true;
    game.paused = true;
    render(game);
  },
  closeHowto() {
    game.showHowto = false;
    game.paused = false;
    render(game);
  },
};

mount({
  onTile: (fragment) => {
    selectFragment(game, fragment);
    render(game);
  },
  onStart: actions.start,
  onTitle: actions.title,
  onHint: actions.hint,
  onHowto: actions.howto,
  onCloseHowto: actions.closeHowto,
});

mountKeyboard(game, render, {
  start: actions.start,
  toggleHowto: () => {
    if (game.showHowto) actions.closeHowto();
    else actions.howto();
  },
});

// The clock: a tick every 100 ms, charged by real elapsed time.
let last = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = (now - last) / 1000;
  last = now;
  tick(game, dt);
  render(game);
}, 100);

// Screenshot setup (?shot=play, ?shot=end): the state is reached by playing
// the game, then the page is left exactly there for the screenshot.
buildTiles(game.tiles);
const shot = shotFromUrl();
if (shot === 'play' || shot === 'end') {
  game.screen = 'play';
  runShot(game, shot);
}
render(game);
