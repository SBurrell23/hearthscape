// Every number and name in the game. Zones are numbered 1 to 7; most things come in seven steps, one per zone.
export const Z = [1, 2, 3, 4, 5, 6, 7]
export const BASE = [0, 1, 6, 12, 18, 24, 30, 36] // the level each zone is meant for
export const XPZ = [0, 10, 17, 27, 39, 52, 67, 84] // xp for one gathered thing in each zone
export const MAX_LEVEL = 50

export const SKILLS = {
  melee: { name: 'Swords', icon: 'sword3', color: '#e8604a', blurb: 'Steady and close. Costs nothing to swing.' },
  ranging: { name: 'Ranging', icon: 'bow3', color: '#7ac85a', blurb: 'Bows. Hit from afar. Every shot uses an arrow, though many can be picked up again.' },
  magic: { name: 'Magic', icon: 'staff4', color: '#7a8cf8', blurb: 'Staves. Throw spells from afar. Every spell burns a rune.' },
  vitality: { name: 'Vitality', icon: 'potion1', color: '#f07a9a', blurb: 'More health. Grows whenever you fight.' },
  woodcutting: { name: 'Woodcutting', icon: 'wood1', color: '#c8925a', blurb: 'Fell trees for smiths, fletchers and hearths.' },
  mining: { name: 'Mining', icon: 'pick2', color: '#a8b0c0', blurb: 'Break ore and gems out of the rock.' },
  fishing: { name: 'Fishing', icon: 'fish1', color: '#5ab8e8', blurb: 'Catch supper in ponds, bogs and holes in the ice.' },
  foraging: { name: 'Foraging', icon: 'crop1', color: '#8ad06a', blurb: 'Gather fibres, herbs and things to eat.' },
  hunting: { name: 'Hunting', icon: 'crit1', color: '#d8b04a', blurb: 'Snare birds and beasts for feathers and quills.' },
  thieving: { name: 'Thieving', icon: 'badge', color: '#b09ad0', blurb: "Lift coins from the King's men, stalls and strongboxes. Stop the dial on the gold, or get caught." },
  cooking: { name: 'Cooking', icon: 'dish1', color: '#f0a04a', blurb: 'Turn catches and crops into meals that heal.' },
  smithing: { name: 'Smithing', icon: 'bar2', color: '#f0784a', blurb: 'Smelt bars; forge swords, helms and tools.' },
  crafting: { name: 'Crafting', icon: 'rope', color: '#d88ab8', blurb: 'Armour, cloaks, amulets and goods to sell.' },
  fletching: { name: 'Fletching', icon: 'arrow2', color: '#a8c060', blurb: 'Bows, arrows and fishing rods.' },
  runecraft: { name: 'Runecraft', icon: 'rune2', color: '#6ad8e0', blurb: 'Draw essence from standing stones; carve runes and staves.' },
  alchemy: { name: 'Alchemy', icon: 'potion3', color: '#a8e05a', blurb: 'Brew herbs into potions, tar, oil and trouble.' },
}
export const SKILL_IDS = Object.keys(SKILLS), FIGHT = ['melee', 'ranging', 'magic']
/** The three ways to fight. slot: the weapon you wear for it. ammo: what each blow uses up. */
export const STYLES = { melee: { name: 'Sword', slot: 'sword', weak: 'swords' }, ranging: { name: 'Bow', slot: 'bow', ammo: 'arrow', weak: 'arrows' }, magic: { name: 'Staff', slot: 'staff', ammo: 'rune', weak: 'magic' } }
export const skillName = (s) => SKILLS[s]?.name ?? (s === 'combat' ? 'Combat' : s)
const need = (l) => Math.round(34 * 1.1 ** (l - 1) + 14 * (l - 1)) // xp from level l to l+1
const TOTAL = [0, 0]; for (let l = 1; l < MAX_LEVEL; l++) TOTAL[l + 1] = TOTAL[l] + need(l)
export const xpFor = (l) => TOTAL[Math.max(1, Math.min(MAX_LEVEL, l))]
export const levelOf = (xp) => { let l = 1; while (l < MAX_LEVEL && xp >= TOTAL[l + 1]) l++; return l }

export const ZONES = [null,
  { id: 1, name: 'Hearthvale', theme: 'Green meadows, old oaks and unpaid taxes', color: '#8ad05a', town: 'Thistlewick', folk: 'farmers and halflings' },
  { id: 2, name: 'The Gloamwood', theme: 'A moonlit forest where the elves keep quiet', color: '#8aa8f8', town: 'Silverbough', folk: 'elves' },
  { id: 3, name: 'The Drownmoor', theme: 'Bog, reeds and very proud goblins', color: '#b8c04a', town: 'Mudwallow', folk: 'goblins' },
  { id: 4, name: 'The Anvil Peaks', theme: 'Autumn highlands over the dwarven deeps', color: '#f09a4a', town: 'Kharn Dural', folk: 'dwarves' },
  { id: 5, name: 'The Sunscour', theme: 'Dunes, date palms and buried kings', color: '#f4d070', town: 'Qasira', folk: 'hobgoblins' },
  { id: 6, name: 'The Frostmarch', theme: 'Snow, silence and one large dragon', color: '#a8dcf8', town: 'Hjolmgard', folk: 'northern giants' },
  { id: 7, name: 'Kingsreach', theme: "The Hollow King's own land, black and burning", color: '#e0506a', town: 'Lastlight', folk: 'the last rebels' },
]

// -- items ---------------------------------------------------------------------------------------------------------
export const ITEMS = {}
const item = (id, name, kind, zone, value, more = {}) => (ITEMS[id] = { id, name, kind, zone, value, ...more })
const N = {
  wood: ['Oak', 'Moonbirch', 'Bog willow', 'Ironmaple', 'Palmwood', 'Frostpine', 'Ebonwood'], ore: ['Copper ore', 'Iron ore', 'Blackiron ore', 'Deepsteel ore', 'Sunbrass ore', 'Mithril ore', 'Emberstone'],
  gem: ['Garnet', 'Moonstone', 'Bog amber', 'Topaz', 'Ruby', 'Sapphire', 'Bloodstone'], fib: ['Flax', 'Silkweed', 'Marsh hemp', 'Woolthistle', 'Desert cotton', 'Icewool moss', 'Gravesilk'],
  herb: ['Meadowsweet', 'Nightshade', 'Toadwort', 'Cragmint', 'Firepetal', 'Snowbell', 'Bloodroot'], crop: ['Turnip', 'Moonberries', 'Marsh onion', 'Cave mushroom', 'Dates', 'Frost kale', 'Black pumpkin'],
  fish: ['Trout', 'Silver eel', 'Mudcat', 'Crag salmon', 'Oasis perch', 'Icefin cod', 'Ghost pike'], crit: ['Pheasant plume', 'Owl feather', 'Heron quill', 'Porcupine quill', 'Sunhawk feather', 'Snow goose feather', 'Raven feather'],
  ess: ['Wind essence', 'Moon essence', 'Mire essence', 'Stone essence', 'Sun essence', 'Frost essence', 'Shadow essence'], bar: ['Bronze bar', 'Iron bar', 'Blackiron bar', 'Dwarfsteel bar', 'Sunbrass bar', 'Mithril bar', 'Embersteel bar'],
  hide: ['Boar hide', 'Wolf pelt', 'Croc scale', 'Troll hide', 'Scorpion plate', 'Yeti fur', 'Gargoyle shard'], odd: ['Rat tail', 'Living bark', 'Toad gland', 'Bat wing', 'Grave linen', 'Wraith frost', 'Hollow bone'],
}
export const CRITTERS = ['', 'Pheasant', 'Gloam owl', 'Marsh heron', 'Porcupine', 'Sunhawk', 'Snow goose', 'Carrion raven']
export const VAL = [0, 2, 5, 9, 15, 23, 34, 48, 66]
for (const [k, names] of Object.entries(N)) names.forEach((n, i) => item(k + (i + 1), n, k === 'bar' ? 'part' : k === 'crop' || k === 'fish' ? 'raw food' : 'material', i + 1, Math.round(VAL[i + 1] * ({ bar: 3, crit: 1.4, ore: 1.1, gem: 2.2, hide: 1.5, odd: 1.5, ess: 0.8 }[k] ?? 1))))
item('gold', 'Gold', 'coin', 1, 1); item('flint', 'Flint', 'material', 1, 1); item('meat', 'Raw meat', 'raw food', 1, 3)
item('badge', 'Crown badge', 'material', 1, 12, { note: "Taken from the King's men. Rebels and traders pay well for them." })
for (const [id, n, z] of [['boss1', "Bailiff's seal", 1], ['boss2', 'Weaver fang', 2], ['boss3', 'Hydra bile', 3], ['boss4', 'Golem heart', 4], ['boss5', 'Sun disc', 5], ['boss6', "Dragon's flame", 6], ['boss7', 'The Hollow Crown', 7]]) item(id, n, 'trophy', z, 0)
const HEAL = [0, 7, 11, 16, 22, 29, 37, 46]
const DISH = ['Trout and turnip pie', 'Moonberry eel', 'Goblin gumbo', 'Miner chowder', 'Date-stuffed perch', 'Winter broth', 'Last supper']
Z.forEach((z) => { item('grill' + z, `Roast ${N.fish[z - 1].toLowerCase()}`, 'food', z, VAL[z] * 2, { heal: HEAL[z], feed: 14 }); item('dish' + z, DISH[z - 1], 'food', z, VAL[z] * 5, { heal: Math.round(HEAL[z] * 1.55), feed: 45 }) })
item('steak', 'Roast meat', 'food', 1, 6, { heal: 9, feed: 18 })
export const TRINKET = ['Straw doll', 'Silk ribbon', 'Reed basket', 'Wool scarf', 'Woven rug', 'Carved bear', 'Mourning veil']
Z.forEach((z) => item('trink' + z, TRINKET[z - 1], 'trade good', z, Math.round(VAL[z] * 5), { note: 'Traders like these.' }))
Z.forEach((z) => { item('rune' + z, N.ess[z - 1].replace('essence', 'rune'), 'ammunition', z, Math.max(1, Math.round(VAL[z] * 0.3)), { tier: z, note: 'A staff burns one for each spell.' }); item('arrow' + z, ['Flint', 'Bronze', 'Iron', 'Blackiron', 'Dwarfsteel', 'Sunbrass', 'Mithril'][z - 1] + ' arrow', 'ammunition', z, Math.max(1, Math.round(VAL[z] * 0.3)), { tier: z, note: 'A bow looses one with each shot.' }) })
export const BUFFS = { swift: ['Swift', 'You move 15% faster', '#8af0c0'], guard: ['Guarded', 'You take 25% less damage', '#c8f04a'], focus: ['Focused', 'You work faster and earn 20% more xp', '#ffb0f0'], fury: ['Fury', 'You deal 25% more damage', '#ff7a2a'], stone: ['Stoneblood', 'You take 35% less damage', '#a8e8ff'], phoenix: ['Phoenix', 'More damage, speed and xp', '#ffe06a'], rested: ['Rested', 'You earn 10% more xp', '#a8c8ff'] }
;[['Healing salve', { heal: 10 }], ['Fleetfoot tonic', { buff: 'swift', secs: 180 }], ['Bogskin brew', { buff: 'guard', secs: 180, heal: 20 }], ["Scholar's draught", { buff: 'focus', secs: 240 }], ['Firebreath tonic', { buff: 'fury', secs: 180, heal: 30 }], ['Stoneblood draught', { buff: 'stone', secs: 180, heal: 40 }], ['Phoenix elixir', { buff: 'phoenix', secs: 240, heal: 60 }]].forEach(([n, m], i) => item('potion' + (i + 1), n, 'potion', i + 1, VAL[i + 1] * 4, m))
for (const [id, n, z, v] of [['rope', 'Rope', 1, 5], ['nails', 'Nails', 1, 3], ['lantern', 'Moon lantern', 2, 34], ['moonsilk', 'Moonsilk', 2, 26], ['tar', 'Bog tar', 3, 32], ['weave', 'Hemp cloth', 3, 30], ['cog', 'Dwarven cog', 4, 60], ['lens', 'Topaz lens', 4, 78], ['tapestry', 'Sun tapestry', 5, 120], ['sunoil', 'Sun oil', 5, 80], ['ward', 'Frost ward', 6, 190], ['sigil', 'Dawn sigil', 7, 300]]) item(id, n, 'part', z, v)
for (const [id, n, z, d] of [['key1', 'Forged travel writ', 1, "Gets you through the King's toll gate."], ['key2', 'Webshears', 2, 'Cuts the great web on the road to the Drownmoor.'], ['key3', 'Goblin blasting keg', 3, 'Clears the rockslide below the Anvil Peaks. Stand back.'], ['key4', 'Master key', 4, 'Opens the sealed dwarven door to the desert.'], ['key5', 'Sunlamp', 5, 'Melts the ice wall of the Frostmarch.'], ['key6', 'Dragonfire horn', 6, 'Breaks the ward on the Black Gate.']]) item(id, n, 'key', z, 0, { note: d })
item('satchel', 'Leather satchel', 'key', 1, 0, { note: 'Seven more pack slots.', price: 300 }); item('haversack', "Traveller's haversack", 'key', 4, 0, { note: 'Seven more pack slots.', price: 1800 })

// -- companions: one for sale in each land, and one at a time comes along ------------------------------------------------------
;[['Wick', 'an ember with opinions', 120, { work: 0.03 }, 'Gather and craft 3% faster'], ['Button', 'a mushroom that got up and followed', 300, { magic: 0.1 }, '10% more magic damage'], ['Puddle', 'a very small frog', 600, { food: 0.2 }, 'Food heals 20% more'], ['Rivet', 'a clockwork mole', 1000, { melee: 0.1 }, '10% more sword damage'],
  ['Dune', 'a desert fox, mostly ears', 1600, { ranging: 0.1 }, '10% more bow damage'], ['Pudge', 'a penguin in a scarf', 2400, { guard: 0.1 }, 'You take 10% less damage'], ['Smoulder', 'a dragon, eventually', 3500, { might: 0.08, work: 0.05 }, '8% more damage of every kind, and work 5% faster']].forEach(([n, what, price, perk, note], i) => item('pet' + (i + 1), n, 'companion', i + 1, 0, { what, price, perk, note }))
export const PETS = Object.keys(ITEMS).filter((i) => ITEMS[i].kind === 'companion')

// -- equipment -----------------------------------------------------------------------------------------------------
export const TIER = ['', 'Flint', 'Bronze', 'Iron', 'Blackiron', 'Dwarfsteel', 'Sunbrass', 'Mithril', 'Dawn']
const SUIT = ['', 'Boarhide', 'Wolfpelt', 'Crocscale', 'Trollhide', 'Scorpion', 'Yeti', 'Gargoyle'], HELM = ['', 'Bronze', 'Iron', 'Blackiron', 'Dwarfsteel', 'Sunbrass', 'Mithril', 'Embersteel'], CLOAK = ['', 'Pheasant', 'Owl', 'Heron', 'Quill', 'Sunhawk', 'Goose-down', 'Raven']
export const POWER = [2, 3.2, 5, 7.5, 10.5, 14, 18, 23, 29], ARMOUR = [0, 5, 10, 16, 23, 31, 40, 50]
const gear = (id, name, slot, tier, more) => item(id, name, 'gear', Math.min(7, Math.max(1, tier)), Math.round(VAL[tier] * 8), { slot, tier, ...more })
Z.forEach((t) => {
  gear('hatchet' + t, `${TIER[t]} hatchet`, 'hatchet', t); gear('pick' + t, `${TIER[t]} pickaxe`, 'pick', t)
  gear('body' + t, `${SUIT[t]} armour`, 'body', t, { armour: Math.round(ARMOUR[t] * 0.55), model: 's' + t }); gear('helm' + t, `${HELM[t]} helm`, 'helm', t, { armour: Math.round(ARMOUR[t] * 0.3), model: 'h' + t }); gear('cloak' + t, `${CLOAK[t]} cloak`, 'cloak', t, { armour: Math.round(ARMOUR[t] * 0.15), sneak: t * 0.015, model: 'k' + t, note: 'A wider mark to hit when thieving' })
  gear('amulet' + t, `${N.gem[t - 1]} amulet`, 'amulet', t, { boost: 0.02 + t * 0.015, note: `${Math.round(2 + t * 1.5)}% more damage` })
})
for (let t = 1; t < 9; t++) {
  gear('sword' + t, t === 8 ? 'Dawnblade' : `${TIER[t]} sword`, 'sword', t, { style: 'melee', power: POWER[t], range: 1.6 })
  gear('bow' + t, t === 8 ? 'Dawnstring' : ['', 'Oak shortbow', 'Oak longbow', 'Moonbirch bow', 'Willow bow', 'Ironmaple bow', 'Palmwood bow', 'Frostpine bow'][t], 'bow', t, { style: 'ranging', power: POWER[t] * 0.95, range: 7 })
  gear('staff' + t, t === 8 ? 'Dawnspire' : ['', 'Wind staff', 'Garnet staff', 'Moonstone staff', 'Amber staff', 'Topaz staff', 'Ruby staff', 'Sapphire staff'][t], 'staff', t, { style: 'magic', power: POWER[t] * 0.98, range: 6.2 })
}
for (const t of [1, 3, 5, 7]) { gear('rod' + t, `${['', 'Oak', '', 'Moonbirch', '', 'Ironmaple', '', 'Frostpine'][t]} rod`, 'rod', t); gear('sickle' + t, `${TIER[t]} sickle`, 'sickle', t); gear('snare' + t, `${TIER[t]} snare`, 'snare', t) }
export const SLOTS = ['sword', 'bow', 'staff', 'helm', 'body', 'cloak', 'amulet', 'hatchet', 'pick', 'sickle', 'rod', 'snare']

// -- things to gather from --------------------------------------------------------------------------------------------
/** kind -> how it plays. need(z): tool tier required. */
export const GATHER = {
  wood: { skill: 'woodcutting', tool: 'hatchet', add: 0, xp: 1, hits: 6, verb: 'Chop', anim: 'chop', need: (z) => z - (z === 1 ? 1 : 0) }, ore: { skill: 'mining', tool: 'pick', add: 1, xp: 1.1, hits: 5, verb: 'Mine', anim: 'mine', need: (z) => z },
  gem: { skill: 'mining', tool: 'pick', add: 3, xp: 1.25, hits: 3, verb: 'Mine', anim: 'mine', need: (z) => z }, flint: { skill: 'mining', tool: 'pick', add: 0, xp: 0.9, hits: 5, verb: 'Collect', anim: 'pick', need: () => 0 },
  fib: { skill: 'foraging', tool: 'sickle', add: 0, xp: 0.9, hits: 4, verb: 'Pick', anim: 'pick', need: () => 0 }, crop: { skill: 'foraging', tool: 'sickle', add: 2, xp: 1.05, hits: 3, verb: 'Pick', anim: 'pick', need: () => 0 },
  herb: { skill: 'foraging', tool: 'sickle', add: 1, xp: 1, hits: 3, verb: 'Pick', anim: 'pick', need: () => 0 }, fish: { skill: 'fishing', tool: 'rod', add: 0, xp: 1.15, hits: 9, verb: 'Fish', anim: 'fish', need: (z) => (z < 3 ? 1 : z < 5 ? 3 : 5) },
  crit: { skill: 'hunting', tool: 'snare', add: 1, xp: 2, hits: 3, verb: 'Snare', anim: 'snare', need: (z) => (z < 3 ? 1 : z < 5 ? 3 : 5) }, ess: { skill: 'runecraft', tool: null, add: 0, xp: 1, hits: 6, verb: 'Draw from', anim: 'scan', need: () => 0 },
  folk: { skill: 'thieving', tool: null, add: 0, xp: 2.4, hits: 3, verb: 'Pickpocket', anim: 'steal', need: () => 0 }, stall: { skill: 'thieving', tool: null, add: 3, xp: 3.3, hits: 2, verb: 'Steal from', anim: 'steal', need: () => 0 },
}
export const FOLK = ['', 'Tax clerk', 'Crown envoy', 'Crown smuggler', 'Toll officer', 'Crown merchant', 'Quartermaster', 'Court noble'], STALL = ['', 'Tithe cart', 'Crown silk crates', 'Seized barrels', 'Gem inspector table', 'Spice tax chest', 'Impounded furs', 'Royal larder']
export const NODES = {}
const NODE_NAME = { wood: (z) => N.wood[z - 1] + ' tree', ore: (z) => N.ore[z - 1].replace(' ore', '') + ' vein', gem: (z) => N.gem[z - 1] + ' rock', flint: () => 'Flint pile', fib: (z) => N.fib[z - 1], crop: (z) => N.crop[z - 1] + ' patch', herb: (z) => N.herb[z - 1], fish: (z) => N.fish[z - 1] + ' shoal', crit: (z) => CRITTERS[z], ess: (z) => z === 4 ? 'Runestone' : N.ess[z - 1].replace('essence', 'stone'), folk: (z) => FOLK[z], stall: (z) => STALL[z] }
for (const [k, g] of Object.entries(GATHER)) for (const z of k === 'flint' ? [1] : Z) NODES[k === 'flint' ? k : k + z] = { id: k === 'flint' ? k : k + z, kind: k, zone: z, name: NODE_NAME[k](z), skill: g.skill, level: z === 1 ? (k === 'gem' ? 3 : k === 'stall' ? 4 : 1) : BASE[z] + g.add, tier: g.need(z), xp: Math.round(XPZ[z] * g.xp), item: k === 'folk' || k === 'stall' ? 'gold' : k === 'flint' ? k : k + z }

// -- creatures ---------------------------------------------------------------------------------------------------------
/** What each big attack looks like, in words. */
export const BIG = { slam: 'strikes the ground all around it', pounce: 'leaps at where you stand', charge: 'hurls itself at where you stand', rush: 'charges in a straight line', sweep: 'swings wide in front of it', spit: 'throws two shots, the second where you moved to', volley: 'rains shots around you', spores: 'bursts the ground in several places', quake: 'shakes a huge circle around it' }
/* Every creature has at least one big attack that turns the ground red first:
   slam: a circle about itself. pounce: it leaps at where you stand. rush: it charges down a lane. sweep: an arc in front. spit: two shots, the second following you. */
export const MOBS = {}, TOUGH = 1.15
const mob = (id, name, zone, level, weak, resist, drops, more = {}) => (MOBS[id] = { id, name, zone, level, weak, resist, hp: Math.round((9 + level * 4.2) * TOUGH), dmg: (1.4 + level * 0.24) * 1.15, speed: 2.6, range: 1.7, rate: 2, sight: 5.5, r: 0.5, h: 1, drops, ...more })
const crown = (z, name, level, weak, resist, more = {}) => mob(`m${z}c`, name, z, level, weak, resist, { badge: 0.55 }, { h: 1.8, gold: Math.round(VAL[z] * 2.2 + 3), ...more })
mob('m1a', 'Hedge rat', 1, 1, 'melee', 'magic', { odd1: 0.75, meat: 0.3 }, { special: 'pounce', h: 0.7, sight: 0 }); mob('m1b', 'Wild boar', 1, 4, 'ranging', 'magic', { hide1: 0.8, meat: 0.6 }, { special: 'rush', sight: 4 }); crown(1, 'Crown recruit', 5, 'magic', 'ranging', { special: 'sweep' })
mob('m2a', 'Dusk wolf', 2, 7, 'melee', 'magic', { hide2: 0.85, meat: 0.4 }, { special: 'pounce', h: 1, speed: 3.2 }); mob('m2b', 'Rotbark', 2, 10, 'magic', 'ranging', { odd2: 0.85 }, { special: 'slam', h: 2.2 }); crown(2, 'Crown poacher', 9, 'ranging', 'melee', { special: 'spit' })
mob('m3a', 'Bog toad', 3, 13, 'ranging', 'melee', { odd3: 0.8, meat: 0.4 }, { special: 'pounce', h: 1, r: 0.6 }); mob('m3b', 'Mire crocodile', 3, 15, 'magic', 'ranging', { hide3: 0.85, meat: 0.5 }, { special: 'rush', r: 0.7 }); crown(3, 'Crown marauder', 14, 'melee', 'magic', { special: 'slam' })
mob('m4a', 'Cave bat', 4, 19, 'ranging', 'melee', { odd4: 0.8 }, { special: 'rush', speed: 3.4, h: 1.7 }); mob('m4b', 'Rock troll', 4, 22, 'magic', 'melee', { hide4: 0.85 }, { special: 'slam', r: 0.7, speed: 2, h: 2.2 }); crown(4, 'Crown sapper', 20, 'melee', 'ranging', { special: 'spit' })
mob('m5a', 'Sand scorpion', 5, 25, 'melee', 'ranging', { hide5: 0.85 }, { special: 'pounce', speed: 3.2, r: 0.6 }); mob('m5b', 'Restless mummy', 5, 28, 'magic', 'ranging', { odd5: 0.85 }, { special: 'spit', speed: 2, h: 1.9 }); crown(5, 'Crown lancer', 26, 'ranging', 'magic', { special: 'rush' })
mob('m6a', 'Ice wraith', 6, 31, 'magic', 'melee', { odd6: 0.8 }, { special: 'spit', speed: 3.3, h: 1.8 }); mob('m6b', 'Yeti', 6, 34, 'ranging', 'magic', { hide6: 0.85, meat: 0.5 }, { special: 'slam', r: 0.8, speed: 2.2, h: 2.3 }); crown(6, 'Crown berserker', 32, 'magic', 'melee', { special: 'sweep' })
mob('m7a', 'Hollow skeleton', 7, 37, 'melee', 'ranging', { odd7: 0.8 }, { special: 'sweep', h: 1.8 }); mob('m7b', 'Gargoyle', 7, 40, 'ranging', 'melee', { hide7: 0.85 }, { special: 'pounce', h: 2 }); crown(7, 'Kingsguard', 39, 'magic', 'ranging', { special: 'rush' })
const boss = (z, name, level, weak, resist, special, more = {}) => mob('b' + z, name, z, level, weak, resist, { ['boss' + z]: 1 }, { boss: true, hp: [0, 130, 260, 400, 650, 830, 1200, 1900][z], dmg: [0, 3, 4.3, 6.1, 9.5, 11.3, 15.8, 19.8][z], r: 1.5, h: 3, range: 2.9, rate: 2.2, sight: 7, special, speed: 2.4, gold: 40 * z, ...more })
boss(1, 'Bailiff Grudge', 6, 'magic', null, 'charge', { also: 'slam' }); boss(2, 'The Weaver', 12, 'melee', 'magic', 'spores', { also: 'pounce' }); boss(3, 'Old Mother Hydra', 18, 'ranging', 'melee', 'volley', { speed: 0, range: 3.6, also: 'sweep' }); boss(4, 'The Forge Golem', 24, 'magic', 'melee', 'quake', { also: 'rush' }); boss(5, 'Sekhar the Undying', 30, 'melee', 'ranging', 'volley', { also: 'rush' }); boss(6, 'Vyrmgard the White', 36, 'ranging', 'magic', 'spores', { also: 'sweep' }); boss(7, 'Malvane, the Hollow King', 41, 'magic', 'melee', 'quake', { also: 'sweep', phases: [['magic', 'melee', 'quake'], ['ranging', 'magic', 'volley'], ['melee', 'ranging', 'spores']], sight: 6 })

// -- townsfolk ---------------------------------------------------------------------------------------------------------
/** n: leader, s: smith, g: general trader, a: herbs and runes, r: bows and hides, i: innkeeper, q: someone with a problem */
export const ROLES = { n: 'Leader', s: 'Smith', g: 'General trader', a: 'Runes and remedies', r: 'Bows and hides', i: 'Innkeeper', q: 'Resident' }
export const INN = ['', 'The Dented Kettle', 'The Hollow Lantern', 'The Soggy Boot', 'The Ninth Barrel', 'The Painted Camel', 'The Frozen Flagon', 'The Last Candle']
export const NPCS = {}
;[['Reeve Maud Barley', 'Tobin Horseshoe', 'Posy Applecart', 'Nettie Thimblewort', 'Wat Fletcher', 'Barnaby Tunn', 'Pip Underhay'], ['Lady Ithrielle', 'Caeldor Brightanvil', 'Nimue Softstep', 'Faelar the Moonwise', 'Sylwen Longsight', 'Orophel', 'Tirrion the Unfinished'],
  ['Boss Grizzlenub', 'Clankit', 'Snag Two-Coins', 'Granny Gloop', 'Fizzwick Toadpoke', 'Mugwort', 'Little Nib'], ['Thane Brunhild Orebeard', 'Dorrin Hammerfall', 'Hilda Copperpot', 'Runewright Balgrim', 'Kettil Boltwright', 'Ulla Stoutheart', 'Old Snorri'],
  ['Caravan-Mother Ushka', 'Rargesh Brasshand', 'Jamil Thousand-Pots', 'Sahra Glassblower', 'Kozz Sandrunner', 'Big Umma', 'Professor Quillon'], ['Jarl Signy Icebraid', 'Hakon Ironlung', 'Britta Herringsen', 'Ylva the Seer', 'Torsten Longbow', 'Gudrun', 'Baby Bjorn'],
  ['Captain Rowena Ash', 'Grim Edda', 'Patch', 'The Whisperer', 'Sir Aldous, Mostly', 'Cook Hobb', 'The Pale Lady']].forEach((l, i) => l.forEach((name, k) => { const r = 'nsgariq'[k]; NPCS[r + (i + 1)] = { zone: i + 1, name, role: r } }))

// -- stations and recipes ----------------------------------------------------------------------------------------------
export const STATIONS = { forge: { name: 'Forge' }, range: { name: 'Cooking range' }, bench: { name: 'Workbench' }, altar: { name: 'Rune altar' }, still: { name: "Alchemist's still" }, bank: { name: 'Bank' }, pets: { name: 'Pet house' }, hearth: { name: 'Hearth' } }
export const RECIPES = {}
const XPL = (l) => { let z = 1; while (z < 7 && l >= BASE[z + 1]) z++; const a = BASE[z], b = BASE[z + 1] ?? 42; return XPZ[z] + ((XPZ[z + 1] ?? 100) - XPZ[z]) * Math.min(1, (l - a) / (b - a)) }
const rec = (id, age, at, skill, level, cost, mult = 1, more = {}) => (RECIPES[id] = { id, n: 1, at, skill, level, cost, age, ...more, xp: Math.round(XPL(level) * mult * (skill === 'fletching' ? 1.5 : 1)) }) // few things are ever fletched, so each teaches more
rec('rope', 1, null, 'crafting', 1, { fib1: 2 }, 0.8); rec('hatchet1', 1, null, 'crafting', 1, { wood1: 2, flint: 2 }, 1.6); rec('pick1', 1, null, 'crafting', 1, { wood1: 2, flint: 2 }, 1.6); rec('sword1', 1, null, 'crafting', 1, { wood1: 2, flint: 1, rope: 1 }, 1.8); rec('rod1', 1, null, 'fletching', 1, { wood1: 2, rope: 1 }, 1.6)
rec('bow1', 1, 'bench', 'fletching', 1, { wood1: 3, rope: 1 }, 2.4); rec('arrow1', 1, 'bench', 'fletching', 1, { wood1: 1, flint: 1, crit1: 1 }, 1.7, { n: 15 }); rec('staff1', 1, 'altar', 'runecraft', 1, { wood1: 2, ess1: 4 }, 2.6); rec('snare1', 1, 'bench', 'crafting', 2, { wood1: 1, rope: 2 }, 2); rec('sickle1', 1, 'bench', 'crafting', 2, { wood1: 1, flint: 3 }, 1.8)
const ODD = (p) => ({ ['odd' + p]: 2 })
for (const t of [2, 3, 4, 5, 6, 7]) {
  const p = t - 1, l = BASE[t]
  rec('hatchet' + t, p, 'forge', 'smithing', l - 2, { ['bar' + p]: 2, ['wood' + p]: 2 }, 3); rec('pick' + t, p, 'forge', 'smithing', l - 2, { ['bar' + p]: 2, ['wood' + p]: 2 }, 3); rec('sword' + t, p, 'forge', 'smithing', l - 1, { ['bar' + p]: 3, ['wood' + p]: 1, ...ODD(p) }, 4)
  rec('bow' + t, p, 'bench', 'fletching', l - 1, { ['wood' + p]: 4, rope: 2, ['hide' + p]: 1 }, 4); rec('staff' + t, p, 'altar', 'runecraft', l - 1, { ['wood' + p]: 3, ['gem' + p]: 1, ['ess' + p]: 6 }, 4)
}
for (const t of [3, 5, 7]) { const p = t - 1, l = BASE[t]; rec('rod' + t, p, 'bench', 'fletching', l - 1, { ['wood' + p]: 3, ['bar' + p]: 1, rope: 1 }, 3); rec('sickle' + t, p, 'forge', 'smithing', l - 1, { ['bar' + p]: 2, ['wood' + p]: 1 }, 3); rec('snare' + t, p, 'bench', 'crafting', l, { ['bar' + p]: 1, ['fib' + p]: 3, rope: 1 }, 3) }
const FUEL = ['', { wood1: 1 }, { ore1: 1 }, { wood3: 1 }, { ore2: 1 }, { ore1: 2 }, { gem4: 1 }, { ess7: 2 }]
Z.forEach((t) => {
  const l = BASE[t]
  rec('bar' + t, t, 'forge', 'smithing', t === 1 ? 1 : l + 1, { ['ore' + t]: 2, ...FUEL[t] }, 1.5); rec('helm' + t, t, 'forge', 'smithing', l + 2, { ['bar' + t]: 2, ['hide' + t]: 1 }, 3)
  rec('body' + t, t, 'bench', 'crafting', l + 2, { ['hide' + t]: 5, ['fib' + t]: 4 }, 5); rec('cloak' + t, t, 'bench', 'crafting', l + 1, { ['crit' + t]: 4, ['fib' + t]: 3 }, 3.2); rec('amulet' + t, t, 'bench', 'crafting', l + 3, { ['gem' + t]: 1, ['bar' + t]: 1 }, 3); rec('trink' + t, t, 'bench', 'crafting', t === 1 ? 2 : l, { ['fib' + t]: 2, ['wood' + t]: 1 }, 2.1)
  rec('grill' + t, t, 'range', 'cooking', l, { ['fish' + t]: 1 }, 1.15); rec('dish' + t, t, 'range', 'cooking', l + 3, { ['fish' + t]: 1, ['crop' + t]: 2 }, 2.4)
  rec('rune' + t, t, 'altar', 'runecraft', l, { ['ess' + t]: 2 }, 1.7, { n: 12 }); if (t > 1) rec('arrow' + t, t, 'bench', 'fletching', l, { ['wood' + t]: 1, ['crit' + t]: 1, ['bar' + (t - 1)]: 1 }, 2.6, { n: 15 })
  rec('potion' + t, t, 'still', 'alchemy', t === 1 ? 1 : l, [{}, { herb1: 2 }, { herb2: 2, crit1: 1 }, { herb3: 2, odd3: 1 }, { herb4: 2, gem2: 1 }, { herb5: 2, gem1: 2 }, { herb6: 2, hide4: 1 }, { herb7: 2, crit7: 1 }][t], 1.9)
})
rec('steak', 1, 'range', 'cooking', 2, { meat: 1 }, 1.1); rec('nails', 1, 'forge', 'smithing', 2, { bar1: 1 }, 1.4, { n: 6 })
rec('lantern', 2, 'forge', 'smithing', 8, { bar2: 1, gem2: 1 }, 2.6); rec('moonsilk', 2, 'bench', 'crafting', 8, { fib2: 3, ess2: 1 }, 2.3); rec('tar', 3, 'still', 'alchemy', 13, { herb3: 2, wood3: 1 }, 2.4); rec('weave', 3, 'bench', 'crafting', 14, { fib3: 3 }, 2.2)
rec('cog', 4, 'forge', 'smithing', 20, { bar4: 1, nails: 2 }, 2.4); rec('lens', 4, 'bench', 'crafting', 21, { gem4: 1, bar2: 1 }, 2.6); rec('tapestry', 5, 'bench', 'crafting', 26, { fib5: 3, moonsilk: 1 }, 2.6); rec('sunoil', 5, 'still', 'alchemy', 26, { herb5: 2, fish5: 1 }, 2.5)
rec('ward', 6, 'altar', 'runecraft', 32, { rune6: 10, gem6: 1 }, 3); rec('sigil', 7, 'altar', 'runecraft', 38, { rune7: 12, gem7: 1, badge: 1 }, 3)
rec('sword8', 7, 'forge', 'smithing', 38, { bar7: 4, gem7: 2, sigil: 1 }, 7); rec('bow8', 7, 'bench', 'fletching', 38, { wood7: 6, bar7: 1, gem7: 1, sigil: 1 }, 7); rec('staff8', 7, 'altar', 'runecraft', 39, { wood7: 4, gem7: 2, sigil: 1 }, 7)
rec('key1', 1, 'bench', 'crafting', 5, { boss1: 1, trink1: 1, rope: 2 }, 6, { key: true }); rec('key2', 2, 'forge', 'smithing', 11, { boss2: 1, bar2: 3, moonsilk: 2 }, 7, { key: true }); rec('key3', 3, 'still', 'alchemy', 16, { boss3: 1, tar: 3, wood3: 6, rope: 3 }, 8, { key: true })
rec('key4', 4, 'forge', 'smithing', 23, { boss4: 1, cog: 3, bar4: 3, gem4: 2 }, 8, { key: true }); rec('key5', 5, 'altar', 'runecraft', 29, { boss5: 1, sunoil: 3, rune5: 20, bar5: 2 }, 8, { key: true }); rec('key6', 6, 'forge', 'smithing', 34, { boss6: 1, bar6: 4, ward: 1, odd6: 4 }, 9, { key: true })
/** Things done at a town's hearth: lighting it (opens its portal) and the oath its people swear to you. */
const HGOLD = [0, 0, 35, 90, 180, 310, 500, 780], OGOLD = [0, 35, 100, 230, 420, 690, 1100, 1600]
Z.forEach((z) => rec('hearth' + z, z, 'hearth', 'woodcutting', z === 1 ? 2 : BASE[z] - 1, z === 1 ? { wood1: 6, flint: 2 } : { ['wood' + (z - 1)]: 8, ['rune' + (z - 1)]: 6, gold: HGOLD[z] }, 5, { build: 'hearth' }))
export const OATHS = ['', 'The Harvest Oath', 'The Moon Oath', 'The Mud Oath', 'The Anvil Oath', 'The Sun Oath', 'The Winter Oath', 'The Last Oath']
const oath = (z, skill, level, cost) => rec('oath' + z, z, 'hearth', skill, level, { ...cost, gold: OGOLD[z] }, 12, { build: 'oath' })
oath(1, 'cooking', 4, { dish1: 2, trink1: 2, bar1: 3 }); oath(2, 'crafting', 10, { lantern: 2, moonsilk: 3, wood2: 6 }); oath(3, 'alchemy', 15, { tar: 3, weave: 3, dish3: 2 }); oath(4, 'smithing', 22, { cog: 4, lens: 2, bar4: 3 })
oath(5, 'crafting', 27, { tapestry: 3, sunoil: 2, gem5: 2 }); oath(6, 'runecraft', 33, { ward: 2, bar6: 3, dish6: 3 }); oath(7, 'runecraft', 39, { sigil: 2, bar7: 4, dish7: 3 })

export const nameOf = (id) => ITEMS[id]?.name ?? STATIONS[id]?.name ?? (id.startsWith('oath') ? OATHS[+id.slice(4)] : id.startsWith('hearth') ? `${ZONES[+id.slice(6)].town} hearth` : MOBS[id]?.name ?? NODES[id]?.name ?? NPCS[id]?.name ?? id)
/** The crafted things a recipe uses up. */
export const needsOf = (id) => Object.keys(RECIPES[id].cost).filter((k) => RECIPES[k])
/** Where an item comes from in the wild. */
export const SOURCES = {}
for (const n of Object.values(NODES)) (SOURCES[n.item] ??= []).push({ node: n.id })
for (const m of Object.values(MOBS)) for (const i of Object.keys(m.drops)) (SOURCES[i] ??= []).push({ mob: m.id })
SOURCES.gold = SOURCES.gold.filter((s) => s.node.startsWith('folk'))
export const STACK = 30, STACK_AMMO = 300, SLOTS_BASE = 28, SLOTS_MORE = 7
export const stackOf = (id) => (ITEMS[id].kind === 'ammunition' ? STACK_AMMO : STACK)

// -- trade ------------------------------------------------------------------------------------------------------------
/** What a trader keeps in stock. role: the letter their id starts with. Nothing you could make yourself, and raw materials only from the lands behind you: what grows here is yours to gather. */
const behind = (z, ...kinds) => kinds.flatMap((k) => Z.filter((t) => t < z).reverse().map((t) => k + t))
export const SHOP = (role, z) => ({
  s: [...behind(z, 'ore'), ...(z > 1 ? ['flint'] : [])],
  g: ['pet' + z, 'satchel', ...(z > 3 ? ['haversack'] : []), ...behind(z, 'wood', 'fib', 'crop')],
  a: behind(z, 'herb', 'ess', 'gem', 'odd'),
  r: behind(z, 'hide', 'crit'),
  i: [...behind(z, 'fish'), ...(z > 1 ? ['meat'] : [])],
})[role] ?? []
export const TRADES = 'sgari'
const LIKES = { s: /^(ore|bar|nails|cog|sword|helm|hatchet|pick|sickle|gem)/, g: /^(trink|fib|wood|rope|weave|cloak|crop|moonsilk|tapestry|badge)/, a: /^(herb|ess|rune|gem|potion|staff|amulet|odd|tar|sunoil|lens|ward|sigil|lantern)/, r: /^(hide|crit|arrow|bow|body|odd|snare|rod|badge)/, i: /^(fish|grill|dish|crop|meat|steak)/ }
export const likes = (role, id) => !!LIKES[role]?.test(id)
export const priceOf = (id) => ITEMS[id].price ?? Math.max(2, Math.ceil(ITEMS[id].value * (ITEMS[id].kind === 'ammunition' ? 1.6 : 3)))
/** Traders pay more for what they deal in. */
export const sellOf = (id, role) => Math.max(ITEMS[id].value ? 1 : 0, Math.floor(ITEMS[id].value * (likes(role, id) ? 0.8 : 0.45)))
export const REST = (z) => [0, 12, 28, 50, 80, 120, 170, 230][z]
