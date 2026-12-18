# Tidebound Duels — 潮汐对决

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/gengwong633/tidebound-duels/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/gengwong633/tidebound-duels/reward.svg)

An original three-lane card duel against the Tidekeeper, built for the
[make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).
Everything is drawn on canvas and synthesized with WebAudio — no image or
sound assets, no network requests, plays offline from static files.

![Mid-match table](screenshots/1-cover.jpg)

## How to play

You duel across three lanes — **Harbor, Reef, Storm** — on a moonlit harbour
table. Both duelists have a life total; first to 0 ♥ loses.

- Each round you draw up to 5 cards and your energy refills
  (2 ϟ in round 1, +1 a round, up to 6).
- Play cards into lanes (max 3 a side), paying their energy cost.
  Every card shows a big **cost** gem, a big **power** shield, a suit and
  maybe an ability.
- **Suit triangle:** Tide beats Ember, Ember beats Stone, Stone beats Tide.
  A card whose suit beats any opposing suit in its lane gains **+2 power**
  (gold badge). Star cards are wild: raw power, no bonus.
- **Abilities:** ≋ Surge (draw 1) · ⚓ Anchor (allies in lane +1, immune to
  Squall) · ϟ Squall (weakest foe in lane −2) · ♥ Mend (win the lane, heal 2).
- Then the Tidekeeper answers — it contests lanes it can flip, presses
  leads, chases triangle bonuses and saves its heavies for later rounds.
- Lanes clash one by one: the higher total power wins the lane and deals
  the difference as damage (capped at 4 per lane).
- Two difficulties: **Calm Tide** (you 20 ♥, Tidekeeper 18 ♥ and −1 energy)
  and **Storm Tide** (you 19 ♥, Tidekeeper 21 ♥ and sharper play).

**Controls:** click a card, then a lane — or keys `1`–`5` + `Q`/`W`/`E`.
`Space` ends the turn, `M` mutes, `H`/`?` shows help, `Esc` pauses,
`R` restarts. Win and loss screens grade your duel (S/A/B/C) and offer a
rematch.

## Run it

```sh
node serve.ts          # http://localhost:8080
node main.ts           # hand-in: copies game/ + screenshots/ to /output
                       # (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
```

Screenshot states are staged deterministically through the game's own code:
`#shot1` mid-match, `#shot2` title, `#shot3` win, `#shot4` loss.
A `?seed=` query parameter reseeds the duel.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/config.js` — lanes, suits, abilities, table geometry, palette
- `game/src/cards.js` — the original 22-card pool and deck recipe
- `game/src/state.js` — match state, seeded RNG, round setup
- `game/src/rules.js` — effective power, playing cards, lane resolution
- `game/src/ai.js` — the Tidekeeper's readable heuristics
- `game/src/render-cards.js` — canvas card faces/backs, suit glyphs
- `game/src/render-table.js` — harbour backdrop, lanes, lane totals
- `game/src/render-hud.js` — life totals, energy pips, hand, buttons
- `game/src/render-screens.js` — title, help, pause, win, loss
- `game/src/input.js` — mouse + keyboard, hit geometry
- `game/src/audio.js` — WebAudio synth SFX
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/main.js` — game loop and turn flow
- `main.ts` / `serve.ts` — deterministic hand-in / local static server
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

MIT licensed. Original idea, names, art and sounds.
