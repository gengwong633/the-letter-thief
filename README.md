# The Letter Thief

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gengwong633/the-letter-thief/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gengwong633/the-letter-thief/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

A thief stole ONE letter from every word. Find the stolen letter, restore the words, close the case.

## How to play

Three cases: Animals, Food & Kitchen, Around Town. Each case has five words, all missing the same letter.

1. **Phase A — Catch the letter:** guess the stolen letter on the A–Z rack or your keyboard. Catch it: +150, and the letter glows into every blank. Miss, and the thief laughs at you.
2. **Phase B — Restore the words:** click a word, type the whole word, press Enter. A right word scores 100 × your streak (x1, x2, x3). Two misses on a word reveals a clue letter.
3. Close all three cases to see your final score and rank, from Rookie up to Legend of the Letter.

Controls: keyboard (type letters and words, Enter to submit) and mouse (click the letter rack and the word cards).

## Run it

Static files, no build step, no network. Serve `game/` and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

## Layout

- `game/` — the game (index.html, styles.css, src/*.js)
- `screenshots/` — title, mid-round and end-of-game renders
- `main.ts` — hands the game in to make.fun (copies `game/` and `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the bounty kit
