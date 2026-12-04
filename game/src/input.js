// Keyboard and mouse input: one place where keys and clicks become game
// actions. Letter keys feed Phase A, word typing feeds Phase B, Enter
// submits, and the letter rack and word cards are clickable. Typing inside
// the word box is left alone (the box handles its own keys).

import {
  SCREEN_END,
  SCREEN_PLAY,
  SCREEN_ROUND_END,
  SCREEN_TITLE,
  guessLetter,
  nextRound,
  selectWord,
  startGame,
  submitWord,
} from './game.js';
import { sfx } from './audio.js';

export function createInput(game, renderNow) {
  let wordBuffer = '';

  /** Re-paint after an action, and play the sound it earned. */
  function after(result, kind) {
    if (kind === 'correct') sfx.correct();
    else if (kind === 'wrong') sfx.wrong();
    else sfx.click();
    renderNow();
    return result;
  }

  function handleLetter(letter) {
    const result = guessLetter(game, letter);
    if (!result) return;
    after(result, result.ok ? 'correct' : 'wrong');
  }

  function handleSubmitWord() {
    const result = submitWord(game, wordBuffer);
    wordBuffer = '';
    if (!result) return;
    after(result, result.ok ? 'correct' : 'wrong');
  }

  window.addEventListener('keydown', (event) => {
    const inBox = document.activeElement && document.activeElement.classList.contains('word-input');
    if (event.key === 'Enter') {
      if (game.screen === SCREEN_TITLE) {
        startGame(game);
        after(null, 'click');
      } else if (game.screen === SCREEN_ROUND_END) {
        nextRound(game);
        after(null, 'click');
      } else if (game.screen === SCREEN_END) {
        startGame(game);
        after(null, 'click');
      } else if (game.screen === SCREEN_PLAY && !inBox) {
        handleSubmitWord();
      }
      return;
    }
    if (inBox) return;
    if (/^[a-zA-Z]$/.test(event.key) && game.screen === SCREEN_PLAY) {
      handleLetter(event.key);
    }
  });

  return {
    /** Phase A from the rack. */
    onLetter(letter) {
      handleLetter(letter);
    },
    /** Phase B: pick a word card, then clear the typed buffer. */
    onSelectWord(index) {
      selectWord(game, index);
      wordBuffer = '';
      after(null, 'click');
    },
    /** Keep the typed word so Enter can submit it from anywhere. */
    onTypeWord(value) {
      wordBuffer = value;
    },
    /** Submit the word in the box. */
    onSubmitWord(value) {
      wordBuffer = value;
      handleSubmitWord();
    },
    /** Title screen start button. */
    onStart() {
      startGame(game);
      after(null, 'click');
    },
    /** Case Closed panel: next case or final verdict. */
    onNextRound() {
      nextRound(game);
      after(null, 'click');
    },
    /** Final screen: play again. */
    onRestart() {
      startGame(game);
      after(null, 'click');
    },
  };
}
