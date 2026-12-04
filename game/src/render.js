// The Letter Thief's face: every screen is plain DOM, painted from the
// game state. Big letters, one clear feedback banner, and a small thief
// mascot drawn as inline SVG (no image files, no network).

import {
  PHASE_LETTER,
  PHASE_WORDS,
  SCREEN_END,
  SCREEN_PLAY,
  SCREEN_ROUND_END,
  SCREEN_TITLE,
  rankFor,
  restoredCount,
  roundBreakdown,
  streakMultiplier,
} from './game.js';

/** The mascot: a cloaked thief with a slouch hat and a mask, drawn in SVG. */
export const THIEF_SVG = `
<svg viewBox="0 0 120 120" role="img" aria-label="The Letter Thief, a cloaked figure in a slouch hat and mask">
  <ellipse cx="60" cy="108" rx="34" ry="7" fill="#000" opacity="0.35"/>
  <path d="M60 22 L22 78 Q60 96 98 78 Z" fill="#3a2f4d"/>
  <circle cx="60" cy="52" r="22" fill="#f4d3a7"/>
  <path d="M34 44 Q60 8 86 44 Q60 30 34 44 Z" fill="#2c2440"/>
  <rect x="30" y="40" width="60" height="7" rx="3" fill="#2c2440"/>
  <path d="M40 52 Q60 46 80 52 L78 62 Q60 56 42 62 Z" fill="#232030"/>
  <circle cx="50" cy="54" r="3.5" fill="#fff"/>
  <circle cx="70" cy="54" r="3.5" fill="#fff"/>
  <path d="M52 74 Q60 79 68 74" stroke="#8a5a3b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M78 84 L96 68" stroke="#f2c94c" stroke-width="4" stroke-linecap="round"/>
  <text x="96" y="62" font-size="16" fill="#f2c94c" font-family="serif" font-weight="bold">A</text>
</svg>`;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The top bar: case, score, streak, progress. */
function topBar(game) {
  const bar = el('div', 'topbar');
  const round = game.round;
  bar.append(
    el('div', 'topbar-case', round ? round.theme.name : 'The Letter Thief'),
    el('div', 'topbar-score', `Score ${game.score}`),
    el('div', 'topbar-streak', `Streak x${streakMultiplier(game)}`),
    el('div', 'topbar-progress', round ? `${restoredCount(game)}/5 words restored` : ''),
  );
  return bar;
}

/** The feedback banner: the last event, green when it went well. */
function banner(game) {
  const good = /Caught!|restored!|Case Closed!/.test(game.lastEvent);
  const node = el('div', `banner${good ? ' banner-good' : ''}`, game.lastEvent);
  node.setAttribute('role', 'status');
  return node;
}

/** The A–Z letter rack for Phase A, with wrong guesses dimmed. */
function letterRack(game, onPick) {
  const rack = el('div', 'rack');
  rack.setAttribute('aria-label', 'Letter rack: pick the stolen letter');
  const round = game.round;
  for (let code = 65; code <= 90; code += 1) {
    const letter = String.fromCharCode(code);
    const button = el('button', 'rack-key', letter);
    button.type = 'button';
    button.dataset.letter = letter;
    if (round.letterCaught && letter === round.letter) button.classList.add('caught');
    if (round.wrongLetters.includes(letter)) button.classList.add('wrong');
    if (round.letterCaught) button.disabled = true;
    button.addEventListener('click', () => onPick(letter));
    rack.append(button);
  }
  return rack;
}

/** One word card: its letters as tiles, blanks where the letter is missing. */
function wordCard(game, wordState, index, onSelect) {
  const round = game.round;
  const card = el('button', 'word-card');
  card.type = 'button';
  if (wordState.solved) card.classList.add('solved');
  if (index === round.selected && !wordState.solved) card.classList.add('selected');
  if (wordState.solved) card.disabled = true;
  const tiles = el('div', 'word-tiles');
  [...wordState.word].forEach((letter, i) => {
    const tile = el('span', 'tile', wordState.shown[i] ? letter : '_');
    if (!wordState.shown[i]) tile.classList.add('blank');
    tiles.append(tile);
  });
  card.append(tiles);
  const tag = el('div', 'word-tag', wordState.solved ? 'restored' : wordState.hintShown ? 'clue shown' : `${wordState.misses} miss${wordState.misses === 1 ? '' : 'es'}`);
  card.append(tag);
  card.addEventListener('click', () => onSelect(index));
  return card;
}

/** The title screen: the mascot, the hook, and the how-to-play panel. */
function titleScreen(game, handlers) {
  const screen = el('div', 'screen screen-title');
  const hero = el('div', 'hero');
  const mascot = el('div', 'mascot');
  mascot.innerHTML = THIEF_SVG;
  hero.append(mascot);
  const titles = el('div', 'titles');
  titles.append(el('h1', 'game-title', 'The Letter Thief'));
  titles.append(el('p', 'game-tagline', 'A thief stole ONE letter from every word. Find it, restore the words, close the case.'));
  hero.append(titles);
  screen.append(hero);

  const howto = el('div', 'howto');
  howto.append(el('h2', '', 'How to play'));
  const steps = el('ol', 'howto-steps');
  const li1 = el('li', '', 'Catch the letter — ');
  li1.append(el('b', '', 'Phase A: '));
  li1.append(document.createTextNode('every word in a case is missing the same letter. Guess it on the rack or your keyboard. Catch it: +150.'));
  const li2 = el('li', '', '');
  li2.append(el('b', '', 'Phase B: '));
  li2.append(document.createTextNode('click a word and type the whole word, then Enter. A right word scores 100 × your streak (x1, x2, x3). Two misses on a word reveals a clue letter.'));
  const li3 = el('li', '', '');
  li3.append(el('b', '', 'The twist: '));
  li3.append(document.createTextNode('the same thief took the same letter from all five words — catch the letter once, and every blank lights up.'));
  steps.append(li1, li2, li3);
  howto.append(steps);
  const controls = el('p', 'howto-controls', 'Controls — keyboard: type letters and words, Enter to submit · mouse: click the letter rack and the word cards. Three cases: Animals, Food & Kitchen, Around Town.');
  howto.append(controls);
  screen.append(howto);

  const start = el('button', 'big-button', 'Start the investigation');
  start.type = 'button';
  start.addEventListener('click', handlers.onStart);
  screen.append(start);
  if (game.best > 0) screen.append(el('p', 'best-line', `Best score: ${game.best}`));
  return screen;
}

/** The play screen: top bar, banner, phase panel, words, rack, word input. */
function playScreen(game, handlers) {
  const screen = el('div', 'screen screen-play');
  screen.append(topBar(game));
  screen.append(banner(game));
  const round = game.round;

  if (round.phase === PHASE_LETTER) {
    const panel = el('div', 'phase-panel');
    panel.append(el('h2', '', 'Phase A — Catch the stolen letter'));
    panel.append(el('p', 'phase-hint', `${round.theme.hint} Every word below is missing the same letter. Which one?`));
    panel.append(letterRack(game, handlers.onLetter));
    screen.append(panel);
  } else {
    const panel = el('div', 'phase-panel');
    panel.append(el('h2', '', `Phase B — Restore the words · the letter is “${round.letter}”`));
    panel.append(el('p', 'phase-hint', 'Click a word, type the whole word, press Enter.'));
    screen.append(panel);
  }

  const words = el('div', 'word-list');
  round.words.forEach((wordState, i) => words.append(wordCard(game, wordState, i, handlers.onSelectWord)));
  screen.append(words);

  if (round.phase === PHASE_WORDS) {
    const selected = round.words[round.selected];
    const form = el('div', 'word-form');
    const label = el('label', 'word-form-label', selected ? `Restore: ${selected.word.split('').map((ch, i) => (selected.shown[i] ? ch : '_')).join(' ')}` : 'All words restored!');
    const input = document.createElement('input');
    input.className = 'word-input';
    input.type = 'text';
    input.maxLength = 12;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = 'Type the word, then Enter';
    input.setAttribute('aria-label', 'Type the full word');
    input.addEventListener('input', () => handlers.onTypeWord(input.value));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') handlers.onSubmitWord(input.value);
      event.stopPropagation();
    });
    form.append(label, input);
    screen.append(form);
  }
  return screen;
}

/** The Case Closed panel between rounds. */
function roundEndScreen(game, handlers) {
  const screen = el('div', 'screen screen-round-end');
  screen.append(topBar(game));
  const panel = el('div', 'end-panel');
  panel.append(el('div', 'end-stamp', 'CASE CLOSED'));
  panel.append(el('h2', '', `${game.round.theme.name} — solved!`));
  const breakdown = roundBreakdown(game);
  const table = el('dl', 'breakdown');
  table.append(el('dt', '', 'Stolen letter'), el('dd', '', `+${breakdown.letter}`));
  table.append(el('dt', '', 'Restored words'), el('dd', '', `+${breakdown.words}`));
  table.append(el('dt', '', 'Case total'), el('dd', '', `+${breakdown.total}`));
  table.append(el('dt', '', 'Score so far'), el('dd', '', `${game.score}`));
  panel.append(table);
  const next = el('button', 'big-button', game.roundIndex >= 2 ? 'See the final verdict' : 'Next case');
  next.type = 'button';
  next.addEventListener('click', handlers.onNextRound);
  panel.append(next);
  screen.append(panel);
  return screen;
}

/** The final screen: total, rank, and play again. */
function endScreen(game, handlers) {
  const screen = el('div', 'screen screen-end');
  const panel = el('div', 'end-panel');
  panel.append(el('div', 'end-stamp', 'CASE CLOSED'));
  panel.append(el('h2', '', 'All three cases closed!'));
  panel.append(el('p', 'final-score', `Final score: ${game.score}`));
  panel.append(el('p', 'final-rank', `Rank: ${rankFor(game.score)}`));
  panel.append(el('p', 'final-note', 'The thief returned every letter. The town can spell again.'));
  const again = el('button', 'big-button', 'Play again');
  again.type = 'button';
  again.addEventListener('click', handlers.onRestart);
  panel.append(again);
  screen.append(panel);
  return screen;
}

/**
 * Paint the whole app from the game state. `handlers` carries the callbacks
 * input.js wires up (start, letter, word select/type/submit, next, restart).
 */
export function render(app, game, handlers) {
  app.textContent = '';
  if (game.screen === SCREEN_TITLE) app.append(titleScreen(game, handlers));
  else if (game.screen === SCREEN_PLAY) app.append(playScreen(game, handlers));
  else if (game.screen === SCREEN_ROUND_END) app.append(roundEndScreen(game, handlers));
  else if (game.screen === SCREEN_END) app.append(endScreen(game, handlers));
  const input = app.querySelector('.word-input');
  // Focus the word box for real players so they can type straight away.
  // Skip it for staged screenshots (?shot=...): focusing scrolls the box
  // into view and pushes the score bar off the top of the frame.
  const isShot = new URLSearchParams(window.location.search).has('shot');
  if (input && !isShot) input.focus();
}
