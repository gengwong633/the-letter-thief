// The screenshot scenes behind ?shot=start|play|play2|end. Each one plays
// the real rules forward from a fresh game with a fixed seed, steered by a
// simple autopilot that always makes the right moves, so the frame is what
// a short game really looks like and the same seed always gives the same
// frame. A shot never waits on the player: the autopilot drives every
// guess, and the scene keeps a visible feedback banner behind.

import { guessLetter, nextRound, startGame, submitWord } from './game.js';

/** Play one whole case the right way: catch the letter, restore each word. */
function solveCase(game) {
  const letter = game.round.letter;
  guessLetter(game, letter);
  for (const word of game.round.words) {
    const target = game.round.words.indexOf(word);
    game.round.selected = target;
    submitWord(game, word.word);
  }
}

/**
 * Stage the named scene on a fresh game and return the score the end scene
 * should show. Any other name stages the title.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    // Case 1, letter caught, two words restored, a third in progress.
    startGame(game);
    guessLetter(game, game.round.letter);
    const words = game.round.words;
    game.round.selected = 0;
    submitWord(game, words[0].word);
    game.round.selected = 1;
    submitWord(game, words[1].word);
    game.round.selected = 2;
    return game;
  }
  if (name === 'play2') {
    // Case 2, letter caught, three words restored, one word carrying a
    // revealed clue letter from two misses, so the hint shows too.
    startGame(game);
    solveCase(game);
    nextRound(game);
    guessLetter(game, game.round.letter);
    const words = game.round.words;
    game.round.selected = 0;
    submitWord(game, words[0].word);
    game.round.selected = 1;
    submitWord(game, words[1].word);
    game.round.selected = 2;
    submitWord(game, 'XXXX');
    submitWord(game, 'XXXX');
    // Leave that word unsolved with its clue letter showing, restore the
    // next one instead, then come back to the hinted word.
    game.round.selected = 3;
    submitWord(game, words[3].word);
    game.round.selected = 2;
    return game;
  }
  if (name === 'end') {
    // All three cases solved the right way: the final verdict screen.
    startGame(game);
    solveCase(game);
    nextRound(game);
    solveCase(game);
    nextRound(game);
    solveCase(game);
    nextRound(game);
    return game;
  }
  return game;
}
