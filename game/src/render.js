// Word Alchemy — rendering: turns the game state into the page the player
// sees. mount() builds the tile table once; render(game) refreshes every
// meter, slot, list and overlay from the state. Nothing here decides rules.

import { COMPOUNDS } from './words.js';
import { clockText, currentRecipe, isSpent } from './state.js';

const els = {};
let onTile = null;

export function mount(handlers) {
  onTile = handlers.onTile;
  const ids = [
    'meter-time', 'meter-score', 'meter-streak', 'meter-brewed',
    'recipe-count', 'recipe-clue', 'slot-a', 'slot-b', 'feedback',
    'hint-button', 'hint-count', 'tiles', 'book-list', 'book-count',
    'book-fill', 'flask-liquid', 'flask-label',
    'title-screen', 'start-button', 'howto-screen',
    'end-screen', 'end-title', 'end-lines', 'end-list',
    'play-again-button', 'title-button', 'howto-button', 'close-howto-button',
  ];
  for (const id of ids) els[id] = document.getElementById(id);
  els['start-button'].addEventListener('click', handlers.onStart);
  els['play-again-button'].addEventListener('click', handlers.onStart);
  els['title-button'].addEventListener('click', handlers.onTitle);
  els['hint-button'].addEventListener('click', handlers.onHint);
  els['howto-button'].addEventListener('click', handlers.onHowto);
  els['close-howto-button'].addEventListener('click', handlers.onCloseHowto);
  els.tiles.addEventListener('click', (event) => {
    const button = event.target.closest('[data-fragment]');
    if (button) onTile(button.dataset.fragment);
  });
}

export function buildTiles(fragments) {
  els.tiles.innerHTML = '';
  for (const fragment of fragments) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.fragment = fragment;
    button.textContent = fragment;
    els.tiles.appendChild(button);
  }
}

export function render(game) {
  // Meters.
  els['meter-time'].textContent = clockText(game.timeLeft);
  els['meter-time'].classList.toggle('low', game.timeLeft <= 30 && game.screen === 'play');
  els['meter-score'].textContent = String(game.score);
  els['meter-streak'].textContent = game.streak > 1 ? `x${game.streak}` : '—';
  els['meter-brewed'].textContent = `${game.discovered.length}/${COMPOUNDS.length}`;

  // The recipe on the cauldron.
  const recipe = currentRecipe(game);
  if (recipe) {
    els['recipe-count'].textContent = `Recipe ${game.recipeIndex + 1} of ${COMPOUNDS.length}`;
    els['recipe-clue'].textContent = recipe.clue;
  } else {
    els['recipe-count'].textContent = 'The book is full';
    els['recipe-clue'].textContent = 'Every compound brewed. Well done, alchemist.';
  }

  // The two slots of the cauldron.
  const [a, b] = game.selected;
  els['slot-a'].textContent = a ?? '·';
  els['slot-b'].textContent = b ?? '·';
  els['slot-a'].classList.toggle('filled', Boolean(a));
  els['slot-b'].classList.toggle('filled', Boolean(b));

  // Feedback line under the cauldron.
  els.feedback.textContent = game.feedback.text;
  els.feedback.className = `feedback ${game.feedback.kind}`;

  // Hints.
  els['hint-button'].disabled = game.hintsLeft <= 0 || game.screen !== 'play';
  els['hint-count'].textContent = `${game.hintsLeft} left`;

  // Tiles: selected, hinted, spent, and the keyboard focus.
  for (const button of els.tiles.children) {
    const fragment = button.dataset.fragment;
    button.classList.toggle('selected', game.selected.includes(fragment));
    button.classList.toggle('hinted', game.hinted === fragment);
    button.classList.toggle('spent', isSpent(game, fragment));
    button.disabled = game.screen !== 'play' || isSpent(game, fragment);
  }
  const focused = els.tiles.children[game.focus];
  if (focused) {
    for (const button of els.tiles.children) button.classList.remove('focused');
    focused.classList.add('focused');
  }

  // The Brew Book: every compound, brewed ones lit, the rest as silhouettes.
  els['book-list'].innerHTML = '';
  for (const compound of COMPOUNDS) {
    const li = document.createElement('li');
    const found = game.discovered.includes(compound.word);
    li.className = found ? 'found' : 'missing';
    li.textContent = found ? compound.word : '·'.repeat(compound.word.length);
    els['book-list'].appendChild(li);
  }
  els['book-count'].textContent = `${game.discovered.length} / ${COMPOUNDS.length} brewed`;
  els['book-fill'].style.width = `${(game.discovered.length / COMPOUNDS.length) * 100}%`;

  // The flask fills as the book does.
  els['flask-liquid'].style.height = `${(game.discovered.length / COMPOUNDS.length) * 100}%`;
  els['flask-label'].textContent = `${game.discovered.length} / ${COMPOUNDS.length}`;

  // Overlays.
  els['title-screen'].hidden = game.screen !== 'title';
  els['howto-screen'].hidden = !game.showHowto;
  els['end-screen'].hidden = game.screen !== 'win' && game.screen !== 'lose';
  if (game.screen === 'win' || game.screen === 'lose') showEnd(game);
}

function showEnd(game) {
  const won = game.screen === 'win';
  els['end-title'].textContent = won ? 'The book is full!' : 'Time’s up!';
  const accuracy = game.correct + game.wrong === 0
    ? 100
    : Math.round((game.correct / (game.correct + game.wrong)) * 100);
  const lines = [
    `Score: ${game.score} points`,
    `Brewed: ${game.discovered.length} of ${COMPOUNDS.length} compounds`,
    `Best streak: ${game.bestStreak}`,
    `Accuracy: ${accuracy}% (${game.correct} brews, ${game.wrong} fizzles)`,
  ];
  if (won) lines.push(`Time bonus: +${game.timeBonus} points (${Math.ceil(game.timeLeft)}s left)`);
  els['end-lines'].innerHTML = '';
  for (const line of lines) {
    const li = document.createElement('li');
    li.textContent = line;
    els['end-lines'].appendChild(li);
  }
  els['end-list'].textContent = game.discovered.length > 0
    ? game.discovered.join(' · ')
    : 'Nothing brewed yet — the cauldron is still cold.';
}
