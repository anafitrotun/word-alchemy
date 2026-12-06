// Word Alchemy — game state: the timer, the score, the selection, and the
// rules for brewing a pair, fizzling, hinting and winning or losing.
// No DOM lives here; render.js draws whatever this module holds.

import { COMPOUNDS, FRAGMENTS, findCompound, mulberry32, shuffled } from './words.js';

export const GAME_SECONDS = 180; // 3:00 on the clock
export const BREW_POINTS = 100; // a correct brew
export const STREAK_STEP = 25; // extra per step of a correct streak (caps at +100)
export const STREAK_CAP = 100;
export const FIZZLE_POINTS = 10; // lost on a wrong pair
export const FIZZLE_SECONDS = 2; // lost on a wrong pair
export const HINT_POINTS = 25; // a hint costs this much
export const HINTS_PER_GAME = 3;
export const TIME_BONUS_PER_SECOND = 5; // added to the score on a win

// A fresh game. A seed fixes the tile order and the recipe order; without
// one the game draws from the clock, so every play is a new table.
export function createGame(seed) {
  const rand = mulberry32(seed === undefined ? (Date.now() % 2147483647) : seed);
  return {
    screen: 'title', // 'title' | 'play' | 'win' | 'lose'
    tiles: shuffled(FRAGMENTS, rand),
    recipes: shuffled(COMPOUNDS, rand),
    recipeIndex: 0,
    selected: [], // up to two fragment strings
    discovered: [], // compound words, in the order they were brewed
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: GAME_SECONDS,
    hintsLeft: HINTS_PER_GAME,
    hinted: null, // the fragment a hint is pointing at, or null
    feedback: { kind: 'info', text: 'Pick two fragments to brew the recipe.' },
    correct: 0,
    wrong: 0,
    focus: 0, // the tile the keyboard is pointing at
    timeBonus: 0,
    paused: false, // the how-to overlay is open; the clock waits
    showHowto: false, // the how-to overlay is on screen
  };
}

export function currentRecipe(game) {
  return game.recipes[game.recipeIndex] ?? null;
}

export function discoveredCount(game) {
  return game.discovered.length;
}

export function isWon(game) {
  return game.discovered.length >= COMPOUNDS.length;
}

// A fragment is spent when every compound that uses it is already brewed.
export function isSpent(game, fragment) {
  return COMPOUNDS.filter((c) => c.parts.includes(fragment)).every((c) =>
    game.discovered.includes(c.word),
  );
}

// Pick (or unpick) a fragment tile. A second pick brews at once.
export function selectFragment(game, fragment) {
  if (game.screen !== 'play') return;
  if (isSpent(game, fragment)) return;
  const at = game.selected.indexOf(fragment);
  if (at !== -1) {
    game.selected.splice(at, 1);
    game.feedback = { kind: 'info', text: 'Pick two fragments to brew the recipe.' };
    return;
  }
  if (game.selected.length >= 2) return;
  game.selected.push(fragment);
  if (game.selected.length === 2) brew(game);
}

// The brew: two fragments meet in the cauldron.
function brew(game) {
  const [a, b] = game.selected;
  const made = findCompound(a, b);
  game.selected = [];
  if (!made) {
    game.wrong += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score - FIZZLE_POINTS);
    game.timeLeft = Math.max(0, game.timeLeft - FIZZLE_SECONDS);
    game.feedback = {
      kind: 'fizzle',
      text: `${a} + ${b} fizzles — no such word. −${FIZZLE_POINTS} points, −${FIZZLE_SECONDS}s.`,
    };
    return;
  }
  if (game.discovered.includes(made.word)) {
    game.feedback = {
      kind: 'info',
      text: `${made.word} is already in your Brew Book.`,
    };
    return;
  }
  game.correct += 1;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const bonus = Math.min(STREAK_CAP, (game.streak - 1) * STREAK_STEP);
  game.score += BREW_POINTS + bonus;
  game.discovered.push(made.word);
  game.hinted = null;
  if (isWon(game)) {
    game.timeBonus = Math.round(game.timeLeft) * TIME_BONUS_PER_SECOND;
    game.score += game.timeBonus;
    game.screen = 'win';
    game.feedback = { kind: 'brew', text: `${made.word} brewed — the book is full!` };
    return;
  }
  game.recipeIndex += 1;
  game.feedback = {
    kind: 'brew',
    text: `${made.word} brewed! +${BREW_POINTS + bonus} points${game.streak > 1 ? ` (streak ×${game.streak})` : ''}.`,
  };
}

// A hint points at one fragment of the current recipe. It costs points and
// there are only three in a game.
export function useHint(game) {
  if (game.screen !== 'play') return;
  if (game.hintsLeft <= 0) {
    game.feedback = { kind: 'info', text: 'No hints left — trust your nose.' };
    return;
  }
  const recipe = currentRecipe(game);
  if (!recipe) return;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_POINTS);
  game.hinted = recipe.parts[0];
  game.feedback = {
    kind: 'hint',
    text: `Hint: the recipe starts with ${recipe.parts[0]}. −${HINT_POINTS} points.`,
  };
}

// One tick of the clock (dt seconds). The game ends when it runs out.
export function tick(game, dt) {
  if (game.screen !== 'play' || game.paused) return;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) {
    game.screen = 'lose';
    game.streak = 0;
    game.feedback = { kind: 'fizzle', text: 'The clock ran out — the brew went cold.' };
  }
}

// How the clock reads, m:ss.
export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
