// The Letter Thief: the rules, the score and the case file. This module
// knows nothing about the DOM; render.js paints what it returns, input.js
// feeds it keystrokes and clicks. Every decision comes from the seeded
// random and the player's actions, never from the clock or Math.random.
//
// The twist: a thief stole ONE letter from every word in a case. First the
// player catches the letter (Phase A), then restores each word with it
// (Phase B). A wrong guess resets the streak; a streak multiplies word
// points (x1, then x2, then x3).

import { THEMES, drawRound } from './words.js';

export const PHASE_LETTER = 'letter';
export const PHASE_WORDS = 'words';
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'round-end';
export const SCREEN_END = 'end';

export const LETTER_POINTS = 150;
export const WORD_POINTS = 100;
export const MAX_STREAK_MULTIPLIER = 3;

/** The thief's taunts, one per wrong letter guess, in rotation. */
export const TAUNTS = [
  '“Ha! That letter was never mine.”',
  '“Nice try, detective. Wrong pocket.”',
  '“I only steal the good letters.”',
  '“You will never catch me like that.”',
  '“That one is still safe in my coat.”',
];

/** Rank titles for the final score. */
export function rankFor(score) {
  if (score >= 3600) return 'Legend of the Letter';
  if (score >= 2600) return 'Master Sleuth';
  if (score >= 1500) return 'Detective';
  return 'Rookie';
}

/** A word as the player sees it: its letters, which are restored, its misses. */
function makeWordState(word, stolenLetter) {
  return {
    word,
    // Every position holding the stolen letter starts blank; the rest is shown.
    shown: [...word].map((ch) => ch !== stolenLetter),
    misses: 0,
    solved: false,
    hintShown: false,
  };
}

/** A fresh game: three cases, score zero, no streak. */
export function createGame(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    roundIndex: 0,
    round: null,
    score: 0,
    streak: 0,
    best: 0,
    tauntIndex: 0,
    // The last thing that happened, shown as a banner ("+200 · Streak x2").
    lastEvent: '',
    // Points earned this round, for the Case Closed panel.
    roundLetterPoints: 0,
    roundWordPoints: 0,
  };
}

/** Deal the next case and open Phase A (catch the letter). */
export function startRound(game) {
  const theme = THEMES[game.roundIndex];
  const { letter, words } = drawRound(theme, game.random);
  game.round = {
    theme,
    letter,
    letterCaught: false,
    phase: PHASE_LETTER,
    words: words.map((word) => makeWordState(word, letter)),
    selected: -1,
    wrongLetters: [],
  };
  game.screen = SCREEN_PLAY;
  game.roundLetterPoints = 0;
  game.roundWordPoints = 0;
  game.lastEvent = `${theme.name} — one letter is missing from every word.`;
  return game.round;
}

export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.lastEvent = '';
  startRound(game);
}

/** How many words of this round are restored. */
export function restoredCount(game) {
  if (!game.round) return 0;
  return game.round.words.filter((w) => w.solved).length;
}

/** The streak multiplier for the next restored word: x1, x2, then x3. */
export function streakMultiplier(game) {
  return Math.min(MAX_STREAK_MULTIPLIER, game.streak + 1);
}

/** Phase A: guess the stolen letter. */
export function guessLetter(game, letter) {
  const round = game.round;
  if (!round || round.phase !== PHASE_LETTER || round.letterCaught) return null;
  const upper = letter.toUpperCase();
  if (!/^[A-Z]$/.test(upper)) return null;
  if (round.wrongLetters.includes(upper)) return { ok: false, repeat: true };
  if (upper === round.letter) {
    round.letterCaught = true;
    round.phase = PHASE_WORDS;
    round.selected = 0;
    game.score += LETTER_POINTS;
    game.roundLetterPoints += LETTER_POINTS;
    game.lastEvent = `Caught! The stolen letter is ${upper}. +${LETTER_POINTS}`;
    return { ok: true, letter: upper };
  }
  round.wrongLetters.push(upper);
  game.streak = 0;
  const taunt = TAUNTS[game.tauntIndex % TAUNTS.length];
  game.tauntIndex += 1;
  game.lastEvent = taunt;
  return { ok: false, taunt };
}

/** Phase B: pick which word to restore (clicking a word, or auto-advance). */
export function selectWord(game, index) {
  const round = game.round;
  if (!round || round.phase !== PHASE_WORDS) return;
  if (index < 0 || index >= round.words.length) return;
  if (round.words[index].solved) return;
  round.selected = index;
}

/** The word currently being restored, or null. */
export function selectedWord(game) {
  const round = game.round;
  if (!round || round.selected < 0) return null;
  return round.words[round.selected];
}

/**
 * Phase B: submit a full word. A right answer scores 100 x the streak
 * multiplier and grows the streak; a wrong one shakes the word, resets the
 * streak, and after the second miss on that word reveals its first still
 * hidden letter as a hint.
 */
export function submitWord(game, text) {
  const round = game.round;
  const target = selectedWord(game);
  if (!round || round.phase !== PHASE_WORDS || !target || target.solved) return null;
  const guess = text.trim().toUpperCase();
  if (!/^[A-Z]+$/.test(guess)) return null;
  if (guess === target.word) {
    target.solved = true;
    target.shown = target.shown.map(() => true);
    const multiplier = streakMultiplier(game);
    const points = WORD_POINTS * multiplier;
    game.score += points;
    game.roundWordPoints += points;
    game.streak += 1;
    game.lastEvent = `${target.word} restored! +${points} · Streak x${multiplier}`;
    const next = round.words.findIndex((w) => !w.solved);
    round.selected = next;
    if (next === -1) {
      game.screen = SCREEN_ROUND_END;
      game.lastEvent = 'Case Closed!';
    }
    return { ok: true, word: target.word, points, multiplier };
  }
  target.misses += 1;
  game.streak = 0;
  let hint = null;
  if (target.misses >= 2 && !target.hintShown) {
    // Reveal the first still-hidden letter of the word as a hint.
    const at = target.shown.findIndex((shown) => !shown);
    if (at !== -1) {
      target.shown[at] = true;
      target.hintShown = true;
      hint = target.word[at];
    }
  }
  game.lastEvent = hint
    ? `Not quite — the thief left a clue: the word holds a “${hint}”.`
    : 'Not that word. Try again.';
  return { ok: false, misses: target.misses, hint };
}

/** Move on: next case, or the final score screen after the third. */
export function nextRound(game) {
  if (game.roundIndex >= THEMES.length - 1) {
    game.screen = SCREEN_END;
    return false;
  }
  game.roundIndex += 1;
  startRound(game);
  return true;
}

/** The score breakdown the Case Closed panel shows. */
export function roundBreakdown(game) {
  return {
    letter: game.roundLetterPoints,
    words: game.roundWordPoints,
    total: game.roundLetterPoints + game.roundWordPoints,
  };
}
