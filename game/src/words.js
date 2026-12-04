// The word pools for The Letter Thief: three case themes, twenty everyday
// English words each, written for this game. Every word is 3 to 7 letters,
// plain and common, so a player can spot the missing letter and rebuild it.
// A round picks one stolen letter and five words that all contain it.

export const THEMES = [
  {
    id: 'animals',
    name: 'Case 1 · Animals',
    hint: 'Something with fur, feathers or fins took the letter.',
    words: [
      'CAT', 'DOG', 'BIRD', 'FISH', 'LION', 'TIGER', 'BEAR', 'WOLF',
      'FOX', 'HORSE', 'MOUSE', 'RABBIT', 'SNAKE', 'EAGLE', 'MONKEY',
      'PANDA', 'ZEBRA', 'SHARK', 'WHALE', 'FROG',
    ],
  },
  {
    id: 'kitchen',
    name: 'Case 2 · Food & Kitchen',
    hint: 'Something you eat, or cook with, took the letter.',
    words: [
      'BREAD', 'CHEESE', 'APPLE', 'PASTA', 'PIZZA', 'SOUP', 'SALAD',
      'HONEY', 'SUGAR', 'BUTTER', 'ONION', 'PEPPER', 'CARROT', 'POTATO',
      'TOMATO', 'CHICKEN', 'COFFEE', 'MILK', 'RICE', 'CAKE',
    ],
  },
  {
    id: 'town',
    name: 'Case 3 · Around Town',
    hint: 'Something you pass on a walk through town took the letter.',
    words: [
      'BRIDGE', 'MARKET', 'SCHOOL', 'PARK', 'HOTEL', 'CINEMA', 'BAKERY',
      'STREET', 'GARDEN', 'MUSEUM', 'LIBRARY', 'STATION', 'TOWER',
      'CASTLE', 'FARM', 'SHOP', 'BANK', 'BEACH', 'ROAD', 'SQUARE',
    ],
  },
];

/**
 * Pick a round from a theme with the seeded random: choose a letter that
 * appears in at least five of the theme's words, then five of those words.
 * Returns the stolen letter and the five words, in the order they are drawn.
 */
export function drawRound(theme, random) {
  const byLetter = new Map();
  for (const word of theme.words) {
    for (const letter of new Set(word)) {
      if (!byLetter.has(letter)) byLetter.set(letter, []);
      byLetter.get(letter).push(word);
    }
  }
  const usable = [...byLetter.entries()].filter(([, words]) => words.length >= 5);
  const [letter, candidates] = usable[Math.floor(random() * usable.length)];
  const pool = [...candidates];
  const picked = [];
  while (picked.length < 5 && pool.length > 0) {
    picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  return { letter, words: picked };
}
