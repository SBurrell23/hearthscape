# Hearthscape

A single-player, isometric adventure for the browser. Seven hearths once kept seven lands warm. King Malvane put them out and wears their fire as a crown. You are the last of the hearthkeepers, the old family who could light them again.

**Play it: https://sburrell23.github.io/hearthscape/**

- Seven lands, each with its own town, folk, creatures, music and boss
- Seven companions to buy, one in each land, who follow you and lend a hand
- One-on-one fights: every creature has a big attack that turns the ground red first. Move, or lose a huge bite of your health
- Sixteen skills. Click one to see everything it can make, now and later
- Swords, bows and staves. Every enemy fears one and shrugs off another
- An 81-step story of four to five hours, plus 42 quests from the people you meet
- Traders, inns, strongboxes with locks to pick, and pockets worth picking if your hand is steady
- Portals between every hearth you light

## Controls

| | |
|---|---|
| Click / hold | Walk, gather, fight, talk / follow the pointer |
| W A S D | Walk |
| Wheel | Zoom |
| Space | Pick a strongbox lock |
| 1 2 3 | Sword, bow, staff |
| F | Eat |
| L M I G K | Quest log, map, pack, gear, skills |

The game saves by itself in your browser.

## Running it

```
npm install
npm run dev       # http://localhost:5190
npm test          # rules, world and story checks
npm run build     # static site in dist/
npm run assets    # rebuild every model (needs Blender 5)
```

## How it is made

- `src/sim`: the rules, world and story in plain JavaScript, with no drawing. A bot in `bot.js` plays the whole game in seconds (`npm run playthrough`).
- `src/client`: three.js scene, interface, and a small synthesiser that plays every tune and sound from text.
- `tools/blender`: Python that builds all 843 models. Nothing is downloaded or borrowed.
