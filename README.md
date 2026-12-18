[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/AstraNex325/emberfall-duels-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/AstraNex325/emberfall-duels-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# Emberfall Duels

A lane-duelling card game that plays offline in desktop Chrome. You and a rival
each command a hero with a life total, growing mana, a hand, a deck and a board
row of summoned creatures. Spend mana to play cards, attack with ready
creatures, trigger abilities, and reduce the rival hero to 0 life before yours
falls. Everything is procedural — DOM/CSS art and WebAudio oscillator sound
effects, no network requests, no external assets.

Open `game/index.html` in a browser (or serve `game/` with any static server)
and play. `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.

## Modes

- **Campaign Ladder** — eight named rivals (Pip the Kindle through Aurelia
  Stormcrown), each with a distinct faction deck, portrait, table theme,
  taunt, life total and AI difficulty. Win to earn up to 3 stars per rival,
  unlock the next rival and add their signature card to your collection.
  Progress is saved in `localStorage`.
- **Daily Duel** — a date-seeded rival and deck: the same challenge for every
  duelist on a given day, reproducible from the calendar date alone.
- **Endless Zen** — escalating waves of stronger rivals with a running score
  (damage, creatures slain, waves cleared, life remaining). Surviving a wave
  heals you and carries your stats into the next.
- **Two-Player Hotseat** — pass-and-play on one keyboard, Ember Aggro versus
  Tide Control, with a pass screen hiding each hand.
- **Card Codex** — all 40 cards grouped by faction, with collection status.

## Card pool and abilities

40 original cards across four factions/suits — Ember (Flame), Tide (Wave),
Thorn (Leaf) and Storm (Bolt) — each with a readable mana cost, attack,
health, rarity gem and rules text. Ten ability keywords:

- **Shield** ignores the first hit; **Burn** deals 2 to the rival hero;
  **Freeze** stops a rival creature attacking; **Draw** draws a card;
  **Heal** restores 3 life; **Charge** attacks immediately;
  **Splash** deals 1 to every rival creature; **Lifesteal** heals for damage
  dealt; **Guard** must be attacked before the hero; **Combo** gains +2/+2
  when played after another card in the same turn.

Three prebuilt decks are selectable before battle: **Ember Aggro** (fast
Charge + Burn), **Tide Control** (Freeze + Draw + Heal) and **Thorn Ramp**
(Guard walls into giant finishers).

## How to play

Each turn your mana grows by 1 (max 10) and refills, and you draw a card.
Click a glowing card in your hand to play it. Click a ready creature (green
glow), then click a highlighted target — a rival creature or the rival hero.
Guard creatures must be attacked first. An empty deck deals growing fatigue
damage. First hero at 0 life loses.

Keyboard: `1`–`7` select a hand card, `Enter`/`Space` plays the selected card
or ends the turn, `Esc` cancels or leaves, `H` opens help. The HUD always
shows both life totals, mana crystals, deck/hand/board counts, turn number,
mode, opponent and campaign progress.

## Layout

- `game/index.html` — page shell and all CSS (table themes, cards, screens)
- `game/src/main.js` — boot, screen flow, mode routing, input, screenshot states
- `game/src/cards.js` — the 40-card pool, factions and ability keywords
- `game/src/decks.js` — three prebuilt decks and the eight-rival ladder
- `game/src/engine.js` — battle state, turn flow, combat and abilities
- `game/src/ai.js` — rival decision making scaled by difficulty
- `game/src/render.js` — battle table, hands, boards, mana and effects
- `game/src/screens.js` — title, codex, help, victory and defeat screens
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/rng.js` — seeded randomness for Daily Duel and screenshots
- `main.ts` — copies `game/` + `screenshots/` to the output dir, writes the dossier
- `vendor/makefun-game.ts` — vendored make.fun dossier library (unmodified)
- `screenshots/` — four 1280×800 renders of the game (`?shot=1..4` states)
