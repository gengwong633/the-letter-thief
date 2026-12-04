// Boot: read ?seed= and ?shot=, then either stage a screenshot scene or
// run the interactive game. A shot paints twice and sets window.__shotReady
// so a screenshot knows the frame is settled; the live game just runs.

import { createRandom } from './random.js';
import { createGame } from './game.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById('app');
const game = createGame(createRandom(seed));
try {
  game.best = Number.parseInt(window.localStorage.getItem('letter-thief.best') ?? '0', 10) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    if (game.score > game.best) {
      game.best = game.score;
      window.localStorage.setItem('letter-thief.best', String(game.best));
    }
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

const input = createInput(game, () => render(app, game, input));

if (shot) {
  stageShot(shot, game);
  if (game.screen === 'end') saveBest();
  let painted = 0;
  const paint = () => {
    render(app, game, input);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  render(app, game, input);
  // Keep the best score when a game ends: watch for the end screen.
  const observer = new MutationObserver(() => {
    if (game.screen === 'end') saveBest();
  });
  observer.observe(app, { childList: true, subtree: true });
}
