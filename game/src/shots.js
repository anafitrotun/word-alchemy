// Word Alchemy — screenshot setup: the ?shot= URLs the maker uses to take
// the entry's screenshots. Every state here is reached by playing the game
// itself — the same selectFragment calls a player makes — never by drawing
// a picture of it. ?shot=start shows the title, ?shot=play a round in
// progress, ?shot=end the win screen. ?seed= fixes the table's layout.

import { selectFragment } from './state.js';

// Brew the first `count` recipes of the game's own order, the way a
// player would: pick each recipe's two fragments in turn.
function brewFirst(game, count) {
  for (let i = 0; i < count; i++) {
    const recipe = game.recipes[game.recipeIndex];
    if (!recipe) break;
    selectFragment(game, recipe.parts[0]);
    selectFragment(game, recipe.parts[1]);
  }
}

// Reach a screenshot state. The game must already be on the 'play' screen
// for the play and end shots.
export function runShot(game, shot) {
  if (shot === 'play') {
    brewFirst(game, 6);
    game.timeLeft = 132; // a round well under way
    const recipe = game.recipes[game.recipeIndex];
    if (recipe) selectFragment(game, recipe.parts[0]); // one slot filled
  } else if (shot === 'end') {
    brewFirst(game, 23);
    game.timeLeft = 41; // a close finish, for a visible time bonus
    const recipe = game.recipes[game.recipeIndex];
    if (recipe) {
      selectFragment(game, recipe.parts[0]);
      selectFragment(game, recipe.parts[1]);
    }
  }
  // 'start' and anything else leave the title screen alone.
}
