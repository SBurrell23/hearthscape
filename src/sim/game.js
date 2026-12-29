// The rules. No graphics or browser code: commands go in, state and events come out, so a bot can play it too.
import { inMark } from './ground.js'
import * as W from './world.js'
import { ITEMS, MAX_LEVEL, NODES, GATHER, MOBS, RECIPES, STATIONS, STYLES, FIGHT, SKILLS, SKILL_IDS, SOURCES, XPZ, VAL, BUFFS, stackOf, SLOTS_BASE, SLOTS_MORE, ZONES, NPCS, REST, levelOf, xpFor, nameOf, skillName, priceOf, sellOf, SHOP } from './data.js'
import { STORY, TASKS, LOGS } from './quests.js'
import { mulberry32 } from './rng.js'
export const SEEN = 256, CYCLE = 1.8, SWING = 1.7, WINDUP = 0.3, MAKE = 1.5, MAKE_BIG = 2.4, EAT = 1.1, DAY = 840, STUN = 2.6, LOCKED = 3, WARY = 80, PEACE = 3, PINS = 8, SPIT = 0.38 /* how long acid is in the air */, WEAK = 1.45, RESIST = 0.6
/** Where a moment falls in the day: at (0..1), night (0 light .. 1 dark), dark, and the seconds until that flips. */
export const clock = (time) => { const at = (time / DAY) % 1, night = clamp((Math.cos((at - 0.78) * Math.PI * 2) - 0.35) * 2.2, 0, 1), dark = at >= NIGHTFALL && at < DAWN; return { at, night, dark, left: (((dark ? DAWN : NIGHTFALL) - at + 1) % 1) * DAY } }
export const NIGHTFALL = 0.625, DAWN = 0.935
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const TASK = Object.fromEntries(TASKS.map((t) => [t.id, t]))

export class Game {
  constructor(save = null) {
    W.buildWorld(); this.rnd = mulberry32(save?.seed ?? (Date.now() & 0xffffff)); this.events = []; this.time = 0; this.marks = []
    this.p = { x: W.START.x, z: W.START.z, dir: 0.8, hp: 22, feed: 80, gold: 0, xp: Object.fromEntries(SKILL_IDS.map((s) => [s, 0])), pack: [], bank: {}, gear: {}, style: 'melee', buffs: {}, moving: false }
    this.f = { hearths: {}, oaths: {}, gates: {}, boxes: {}, studied: {}, met: {}, made: {}, kills: {}, tasks: {}, step: 0, count: 0, home: 0, zones: { 1: true }, deaths: 0, won: false, tip: {} }
    this.track = { kind: 'story' }; this.pins = []; this.lock = null; this.seen = new Uint8Array(SEEN * SEEN)
    if (save) this.load(save)
    for (let n = 1; n < 7; n++) W.setGate(n, !!this.f.gates[n])
    this.nodes = W.nodes.map((n) => ({ ...n, left: this.hits(n), back: 0 })); this.nodeById = new Map(this.nodes.map((n) => [n.id, n])); this.byType = {}
    for (const n of this.nodes) (this.byType[n.type] ??= []).push(n); this.prey = this.nodes.filter((n) => NODES[n.type].kind === 'crit')
    this.aim = {}; this.mobs = W.mobSpawns.map((m) => ({ ...m, hx: m.x, hz: m.z, dir: this.rnd() * 6, hp: MOBS[m.type].hp, max: MOBS[m.type].hp, wait: this.rnd() * 4, tx: m.x, tz: m.z, hit: 0, sp: 5, aggro: false, dead: 0, stuck: 0, moving: false })); this.mobById = new Map(this.mobs.map((m) => [m.id, m]))
    if (W.isBlocked(this.p.x, this.p.z)) for (let k = 0, { x, z } = this.p; k < 400; k++) { const a = k * 2.4, R = 0.5 + k * 0.05, u = x + Math.cos(a) * R, v = z + Math.sin(a) * R; if (!W.isBlocked(u, v)) { this.p.x = u; this.p.z = v; break } }
    this.act = null; this.path = []; this.steer = null; this.idle = 0; this.lastHurt = -99; this.eatT = 0; this.stunT = 0; this.reveal(true)
  }
  hits(n) { const d = NODES[n.type], h = GATHER[d.kind].hits; return d.skill === 'thieving' ? h : h + ((this.rnd() * 3) | 0) - 1 }
  emit(t, d = {}) { this.events.push({ t, ...d }) }
  say(text, kind = '') { this.emit('msg', { text, kind }) }

  // -- skills and items ----------------------------------------------------------------------------------------------
  lv(s) { return levelOf(s === 'combat' ? FIGHT.reduce((a, k) => a + this.p.xp[k], 0) : this.p.xp[s]) }
  get maxHp() { return Math.round(20 + this.lv('vitality') * 2.3) }
  buff(k) { return this.p.buffs[k] > 0 }
  gain(s, n) {
    if (this.buff('focus') || this.buff('phoenix')) n *= 1.2; if (this.buff('rested')) n *= 1.1
    const a = this.lv(s); this.p.xp[s] += n; const b = this.lv(s); this.emit('xp', { skill: s, n: Math.round(n) })
    if (b > a) { if (s === 'vitality') this.p.hp += (b - a) * 2.3; this.emit('level', { skill: s, level: b }); this.say(`${SKILLS[s].name} is now level ${b}.`, 'good') }
  }
  earn(n) { n = Math.round(n); this.p.gold += n; this.emit('item', { id: 'gold', n }) }
  get slots() { return SLOTS_BASE + (this.f.made.satchel ? SLOTS_MORE : 0) + (this.f.made.haversack ? SLOTS_MORE : 0) }
  inPack(id) { let n = 0; for (const s of this.p.pack) if (s.id === id) n += s.n; return n }
  count(id) { if (id === 'gold') return this.p.gold; if (ITEMS[id]?.kind === 'gear') return this.owns(id) ? 1 : this.has(id); return this.has(id) }
  owns(id) { const g = ITEMS[id], e = this.p.gear[g.slot]; return e === id || (e && ITEMS[e].tier >= g.tier) }
  /** Adds what fits, returns how many did not. */
  add(id, n = 1, quiet = false) {
    if (id === 'gold') { this.p.gold += n; if (!quiet) this.emit('item', { id, n }); return 0 }
    let left = n; const S = stackOf(id)
    for (const s of this.p.pack) if (s.id === id && s.n < S && left) { const k = Math.min(left, S - s.n); s.n += k; left -= k }
    while (left && this.p.pack.length < this.slots) { const k = Math.min(left, S); this.p.pack.push({ id, n: k }); left -= k }
    if (!quiet && n > left) this.emit('item', { id, n: n - left }); return left
  }
  give(id, n = 1) { const l = this.add(id, n); if (l) { this.p.bank[id] = (this.p.bank[id] ?? 0) + l; this.say(`Pack full: ${l} ${nameOf(id)} sent to the bank.`) } }
  /** The pack as you see it: one entry per slot, a stack or null. Stacks remember their slot; new ones take the first gap. */
  layout() {
    const out = Array(this.slots).fill(null), loose = []; for (const s of this.p.pack) if (s.at >= 0 && s.at < out.length && !out[s.at]) out[s.at] = s; else loose.push(s)
    for (const s of loose) { s.at = out.indexOf(null); if (s.at >= 0) out[s.at] = s } return out
  }
  /** Put a stack in another slot. It swaps with what is there, or tops it up if it is the same thing. */
  rearrange(from, to) {
    const l = this.layout(), a = l[from], b = l[to]; if (!a || from === to || !(to >= 0 && to < l.length)) return false; const S = stackOf(a.id)
    if (b?.id === a.id && b.n < S && a.n < S) { const k = Math.min(a.n, S - b.n); b.n += k; a.n -= k; if (!a.n) this.p.pack.splice(this.p.pack.indexOf(a), 1); return true }
    a.at = to; if (b) b.at = from; return true
  }
  takePack(id, n) { for (let i = this.p.pack.length - 1; i >= 0 && n; i--) { const s = this.p.pack[i]; if (s.id !== id) continue; const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) this.p.pack.splice(i, 1) } return n }
  spend(id, n) { if (id === 'gold') { this.p.gold -= n; return } n = this.takePack(id, n); if (n) { this.p.bank[id] -= n; if (this.p.bank[id] <= 0) delete this.p.bank[id] } }
  /** The camp you are standing in, or 0. */
  get atTown() { for (let z = 1; z < 8; z++) if (Math.hypot(W.towns[z].x - this.p.x, W.towns[z].z - this.p.z) < W.TOWN_R + 1) return z; return 0 }
  /** What crafting can use: the hearths pass materials from the bank, wherever you are. */
  has(id) { return id === 'gold' ? this.p.gold : this.inPack(id) + (this.p.bank[id] ?? 0) }
  tier(slot) { const g = this.p.gear[slot]; return g ? ITEMS[g].tier : 0 }
  get armour() { return ['body', 'helm', 'cloak'].reduce((a, s) => a + (this.p.gear[s] ? ITEMS[this.p.gear[s]].armour : 0), 0) }
  wear(id) {
    const g = ITEMS[id], old = this.p.gear[g.slot]; if (this.inPack(id)) this.takePack(id, 1); else if (this.p.bank[id]) this.spend(id, 1); else return; this.p.gear[g.slot] = id; if (old) this.give(old, 1); if (g.style) this.p.style = g.style
    this.emit('gear'); this.emit('sound', { s: 'equip' })
  }

  // -- companions ----------------------------------------------------------------------------------------------------------
  /** How much your companion helps with something, as a fraction. */
  perk(k) { return ITEMS[this.p.gear.pet]?.perk[k] ?? 0 }
  /** Call one you own to your side, or send the one beside you home. */
  callPet(id) { if (!this.f.made[id] || ITEMS[id]?.kind !== 'companion') return false; if (!this.nearStation('pets')) { this.say('You can only swap pets at a pet house.', 'bad'); return false } if (this.p.gear.pet === id) delete this.p.gear.pet; else this.p.gear.pet = id; this.emit('gear'); this.emit('sound', { s: 'equip' }); return true }

  // -- the three ways to fight ----------------------------------------------------------------------------------------------
  get weapon() { return ITEMS[this.p.gear[STYLES[this.p.style].slot]] }
  setStyle(s) { if (!STYLES[s] || s === this.p.style) return !!STYLES[s]; if (!this.p.gear[STYLES[s].slot]) { this.say(`You have no ${STYLES[s].name.toLowerCase()} yet.`, 'bad'); return false } this.p.style = s; this.emit('gear'); this.emit('sound', { s: 'equip' }); if (this.act?.kind === 'fight') this.approach(); return true }
  /** The best arrow or rune for what you hold: as good as the weapon can use, else whatever there is. */
  ammoFor(style = this.p.style) { const a = STYLES[style].ammo; if (!a) return null; const w = this.tier(STYLES[style].slot); let hi = null; for (let t = 1; t < 8; t++) if (this.has(a + t)) { if (t <= Math.max(1, w)) hi = a + t; else return hi ?? a + t } return hi }
  ammoLeft(style = this.p.style) { const a = STYLES[style].ammo; if (!a) return Infinity; let n = 0; for (let t = 1; t < 8; t++) n += this.has(a + t); return n }
  /** What a creature is weak to and shrugs off right now. The king changes as he bleeds. */
  ward(m) { const M = MOBS[m.type]; if (!M.phases) return [M.weak, M.resist, M.special]; const k = m.hp / m.max; return M.phases[k > 2 / 3 ? 0 : k > 1 / 3 ? 1 : 2] }
  /** The style you would do best with against this kind of creature. */
  bestStyle(type) { const m = this.mobs.find((q) => q.type === type && !q.dead) ?? { type, hp: 1, max: 1 }, [w, r] = this.ward(m); let b = null, bs = 0; for (const s in STYLES) { const g = ITEMS[this.p.gear[STYLES[s].slot]]; if (!g) continue; const v = g.power * (s === w ? WEAK : s === r ? RESIST : 1) * (this.ammoLeft(s) < 6 ? 0.55 : 1); if (v > bs) { bs = v; b = s } } return b }
  get reachZone() { let z = 1; while (this.f.gates[z]) z++; return z }

  // -- stations -------------------------------------------------------------------------------------------------------
  /** Where you can use a station: [{x,z,zone}] */
  stationsOf(id) { const out = []; if (id === 'range') out.push({ ...W.CAMP0.slots.range, zone: 0 }); for (let z = 1; z < 8; z++) if (this.f.met['t' + z] && W.towns[z].slots[id]) out.push({ ...W.towns[z].slots[id], zone: z }); return out }
  nearStation(id) { return !id || this.stationsOf(id).some((s) => dist(s, this.p) < 3.6) }
  /** Why a recipe cannot be made right now, or null. */
  blocker(id, times = 1) {
    const r = RECIPES[id]; if (!r) return 'Unknown'
    if (r.build) { const z = +id.at(-1); if (r.build === 'hearth' && this.f.hearths[z]) return 'Already lit'; if (this.f.oaths[z]) return 'Already sworn'; if (r.build === 'oath' && !this.f.hearths[z]) return 'Light the hearth first'; if (z > this.reachZone) return 'You have not reached this land yet' }
    if (this.lv(r.skill) < r.level) return `Needs ${SKILLS[r.skill].name} ${r.level}`
    for (const [k, n] of Object.entries(r.cost)) if (this.has(k) < n * times) return `Needs ${n * times} ${nameOf(k)}`
    if (r.build) { if (dist(this.siteOf(id), this.p) > 4) return 'Stand at the hearth' } else if (!this.nearStation(r.at)) return `Stand at ${/^[aeiou]/i.test(STATIONS[r.at].name) ? 'an' : 'a'} ${STATIONS[r.at].name.toLowerCase()}`
    return null
  }
  siteOf(id) { return W.towns[+id.at(-1)].slots.hearth }
  canTimes(id) { let n = 99; for (const [k, c] of Object.entries(RECIPES[id].cost)) n = Math.min(n, Math.floor(this.has(k) / c)); return n }

  /** The one creature you are fighting. Fights are one against one: until it is dead or left behind, nothing else joins in. */
  get rival() { return this.mobs.find((m) => m.aggro && !m.dead) }
  // -- commands ---------------------------------------------------------------------------------------------------------
  stop() { this.act = null; this.lock = null; this.path = []; this.steer = null }
  moveTo(x, z, limit = 60000) { this.stop(); this.foeHold = this.time + 0.5; this.path = W.findPath(this.p.x, this.p.z, x, z, 0, limit) ?? [] }
  /** Keep heading for a point that keeps moving: straight at it when the way is clear, round things when it is not. Call it every frame. */
  follow(x, z) {
    const p = this.p, d = Math.hypot(x - p.x, z - p.z); if (d < 0.6) { this.stop(); return }
    if (this.time < (this.around ?? 0) && this.path.length) return
    let clear = true; for (let s = 0.3; s < d && clear; s += 0.3) clear = !W.isBlocked(p.x + ((x - p.x) / d) * s, p.z + ((z - p.z) / d) * s)
    if (clear) this.setSteer(x - p.x, z - p.z); else { this.around = this.time + 0.25; this.moveTo(x, z, 5000) }
  }
  setSteer(dx, dz) { if (!dx && !dz) { this.steer = null; return } this.act = null; this.lock = null; this.path = []; this.steer = [dx, dz] }
  /** Walk to something and use it. */
  use(kind, id, want) {
    const o = this.find(kind, id); if (!o || this.stunned) return false; if (['gather', 'fight', 'study'].includes(kind) && this.act?.kind === kind && this.act.id === id) return true; if (kind === 'fight') { const r = this.rival; if (r && r !== o) { this.foe = r.id; this.say(`Finish your fight with ${MOBS[r.type].boss ? MOBS[r.type].name : `the ${MOBS[r.type].name.toLowerCase()}`} first.`, 'bad'); return false } } this.stop(); this.act = { kind, id, o, t: 0, go: true }; if (kind === 'fight') this.foe = id
    if (kind === 'gather' && o.back && NODES[o.type].skill === 'thieving') { this.say(`${NODES[o.type].kind === 'folk' ? 'Those pockets are empty, and their owner is watching you.' : 'Nothing left to take.'} Come back in ${Math.ceil(o.back - this.time)} seconds.`, 'bad'); this.act = null; return false }
    if (kind === 'gather') { const why = this.gatherBlock(o); if (why) { this.say(why, 'bad'); this.act = null; return false } this.act.want = want ?? this.wanted(o.type) }
    return this.approach()
  }
  get stunned() { return this.time < this.stunT }
  find(kind, id) {
    const F = { gather: () => this.nodeById.get(id), fight: () => { const m = this.mobById.get(id); return m && !m.dead ? m : null }, talk: () => W.npcs.find((n) => n.id === id), study: () => W.landmarks.find((l) => l.id === id), box: () => W.boxes.find((p) => p.id === id), gate: () => W.GATES[id], station: () => { const [z, s] = id.split(':'); return { ...(+z ? W.towns[z] : W.CAMP0).slots[s], zone: +z, st: s } }, grave: () => this.f.grave }
    return F[kind]?.()
  }
  /** Where a thing really is: small game runs about, everything else stays where it was put. */
  spot(o) { return o.live ?? o }
  range(a = this.act) { const o = a.o; return a.kind === 'fight' ? (this.weapon?.range ?? 1.5) + MOBS[o.type].r : { gather: NODES[o.type]?.kind === 'fish' ? 2.3 : 1.75, talk: 2, study: 5, box: 1.9, gate: 3, grave: 1.6, station: a.o.st === 'hearth' ? 2.6 : a.o.st === 'portal' ? 1.2 : 2.1 }[a.kind] }
  /** In reach: a fight opens with an almost immediate blow, as long as the last one is far enough back. */
  ready(a) { a.t = a.kind === 'fight' ? SWING - Math.max(WINDUP, (this.nextHit ?? 0) - this.time) : 0; a.tries = 0 }
  approach() {
    const a = this.act, r = this.range(), at = this.spot(a.o); if (dist(this.p, at) <= r) { this.path = []; if (a.go) { a.go = false; this.ready(a) } return true }
    const p = W.findPath(this.p.x, this.p.z, at.x, at.z, r - 0.15); if (!p) { this.say('You cannot get there from here.', 'bad'); this.act = null; return false }
    if (!p.length) p.push([Math.floor(this.p.x) + 0.5, Math.floor(this.p.z) + 0.5]) // the middle of this very tile is near enough, its edge is not
    this.path = p; a.go = true; a.px = at.x; a.pz = at.z; return true
  }
  gatherBlock(n) {
    const d = NODES[n.type], g = GATHER[d.kind]
    if (this.lv(d.skill) < d.level) return `Needs ${SKILLS[d.skill].name} ${d.level}. You are ${this.lv(d.skill)}.`
    if (g.tool && this.tier(g.tool) < d.tier) return `Needs ${/^[aeiou]/i.test(nameOf(g.tool + d.tier)) ? 'an' : 'a'} ${nameOf(g.tool + d.tier).toLowerCase()}${this.tier(g.tool) || d.tier > 1 ? ' or better' : ''}.`
    return null
  }
  craft(id, times = 1) {
    const why = this.blocker(id); if (why) { this.say(why + '.', 'bad'); return false }
    const r = RECIPES[id]; const n = r.build || ['gear', 'key'].includes(ITEMS[id].kind) ? 1 : Math.min(times, this.canTimes(id)); this.stop(); const s = r.build ? this.siteOf(id) : this.stationsOf(r.at ?? '').sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]; if (s) this.p.dir = Math.atan2(s.x - this.p.x, s.z - this.p.z); 
    if (r.build) this.finishCraft(id, 1); else this.act = { kind: 'craft', id, n, done: 0, t: 0, secs: ['gear', 'key'].includes(ITEMS[id].kind) ? MAKE_BIG : MAKE }; return true
  }
  /** Seconds per swing, or per thing made. Focus speeds up the work, not the fighting. */
  get cycle() { const a = this.act; return a?.kind === 'fight' ? SWING : (a?.kind === 'craft' ? a.secs : CYCLE) * (this.buff('focus') || this.buff('phoenix') ? 0.87 : 1) / (1 + this.perk('work') + this.perk(a?.kind)) }
  /** How far through a mouthful you are, 0 to 1, or null when you are free to eat again. */
  get eating() { return this.ate && this.time < this.eatT ? 1 - (this.eatT - this.time) / EAT : null }
  healOf(id) { return Math.round(ITEMS[id].heal) }
  eat(id) {
    if (!id) { const f = this.p.pack.filter((s) => ITEMS[s.id].heal && ITEMS[s.id].kind !== 'potion').sort((a, b) => ITEMS[a.id].heal - ITEMS[b.id].heal), miss = this.maxHp - this.p.hp; id = (f.find((s) => ITEMS[s.id].heal >= miss) ?? f.at(-1))?.id ?? (this.inPack('potion1') ? 'potion1' : null) }
    const it = ITEMS[id]; if (!it || !this.inPack(id)) { this.say('You have nothing to eat.', 'bad'); return false } if (this.time < this.eatT || this.stunned) return false
    if (!it.heal && !it.buff) return false; this.takePack(id, 1); this.eatT = this.time + EAT; this.ate = id
    if (it.heal) { const n = this.healOf(id); this.p.hp = Math.min(this.maxHp, this.p.hp + n); this.emit('heal', { n }) } if (it.feed) this.p.feed = Math.min(100, this.p.feed + it.feed); if (it.buff) { this.p.buffs[it.buff] = it.secs; this.say(`${BUFFS[it.buff][0]}: ${BUFFS[it.buff][1].toLowerCase()} for ${it.secs / 60} minutes.`, 'good') }
    this.emit('sound', { s: it.kind === 'potion' ? 'drink' : 'eat' }); return true
  }
  drop(i) { const s = this.p.pack[i]; if (s && !['key', 'trophy'].includes(ITEMS[s.id].kind)) this.p.pack.splice(i, 1) }
  store(id, n = 9999) { if (!this.atTown) return; const k = Math.min(n, this.inPack(id)); this.takePack(id, k); if (k) this.p.bank[id] = (this.p.bank[id] ?? 0) + k }
  fetch(id, n = 9999) { if (!this.atTown) return; const k = Math.min(n, this.p.bank[id] ?? 0), l = k - this.add(id, k, true); this.p.bank[id] -= l; if (this.p.bank[id] <= 0) delete this.p.bank[id] }
  storeAll() { for (const id of new Set(this.p.pack.map((s) => s.id))) if (!['food', 'potion', 'key', 'gear', 'ammunition'].includes(ITEMS[id].kind)) this.store(id) }
  travel(z) { if (!this.f.hearths[z] || !this.nearPortal) return false; this.stop(); this.act = { kind: 'beam', to: z, t: 0, secs: 1.1 }; this.emit('sound', { s: 'beam' }); return true }
  get nearPortal() { for (let z = 1; z < 8; z++) if (this.f.hearths[z] && dist(W.towns[z].slots.portal, this.p) < 3) return z; return 0 }
  /** Untracks what is finished: a recipe once you have made it, a skill once there is nothing left to learn. */
  tidy() { for (const { kind, id } of [...this.pins]) if (kind === 'recipe' ? RECIPES[id].build ? this.blocker(id)?.startsWith('Already') : ITEMS[id].kind === 'gear' && this.owns(id) : kind === 'skill' ? this.lv(id) >= MAX_LEVEL : this.f.tasks[id]?.s === 'done') this.ticked(kind, id) }
  ticked(kind, id) { if (kind === 'recipe') { this.say(`Done: ${nameOf(id).toLowerCase()} is made.`, 'good'); this.emit('sound', { s: 'task' }) } this.unpin(kind, id) }
  accept(id) { const t = TASK[id]; if (this.f.tasks[id] || this.atTown !== t.zone) return false; this.f.tasks[id] = { s: 'on', n: 0 }; this.pin('task', id); this.emit('task', { id, s: 'on' }); this.checkTasks(); return true }
  turnIn(id) {
    const t = TASK[id], g = t.goal; if (this.f.tasks[id]?.s !== 'on' || !g.deliver || this.count(g.deliver) < g.n) return false
    this.spend(g.deliver, g.n); this.finishTask(t); return true
  }
  price(id, z) { return Math.max(1, Math.ceil(priceOf(id) * (this.f.oaths[z] ? 0.9 : 1))) }
  buy(npc, id, n = 1) {
    if (ITEMS[id]?.price) n = 1; const role = npc[0], z = +npc[1], c = this.price(id, z) * n; if (!SHOP(role, z).includes(id)) return false; if (this.p.gold < c) { this.say(`That costs ${c} gold. You have ${this.p.gold}.`, 'bad'); return false }
    if (ITEMS[id].price) { const pet = ITEMS[id].kind === 'companion'; if (this.f.made[id]) { this.say(pet ? `${ITEMS[id].name} is already yours.` : 'You already wear one.', 'bad'); return false } if (this.p.gold < c) return false; this.f.made[id] = 1; this.p.gold -= c; const free = pet && !this.p.gear.pet; if (free) { this.p.gear.pet = id; this.emit('gear') } this.say(!pet ? 'Seven more pack slots.' : free ? `${ITEMS[id].name} is coming with you. ${ITEMS[id].note}.` : `${ITEMS[id].name} is waiting for you at the pet house.`, 'good'); this.emit('sound', { s: 'coin' }); return true }
    this.p.gold -= c; this.give(id, n); this.emit('sound', { s: 'coin' }); return true
  }
  sell(npc, id, n = 1) { n = Math.min(n, this.inPack(id)); if (!n || !ITEMS[id].value) return false; this.takePack(id, n); this.earn(sellOf(id, npc[0]) * n); this.emit('sound', { s: 'coin' }); return true }
  rest(npc) { const z = +npc[1], c = REST(z); if (this.p.gold < c) { this.say(`A bed costs ${c} gold.`, 'bad'); return false } this.p.gold -= c; this.p.hp = this.maxHp; this.p.feed = 100; this.p.buffs.rested = 600; this.say('You sleep like a stone. 10% more xp for ten minutes.', 'good'); this.emit('rested'); this.emit('sound', { s: 'sleep' }); return true }
  /** Untaken quests in a town, and who has them. */
  offers(z) { return TASKS.filter((t) => t.zone === z && !this.f.tasks[t.id]) }

  // -- time ---------------------------------------------------------------------------------------------------------------
  step(dt) {
    this.time += dt; const p = this.p
    for (const k in p.buffs) if ((p.buffs[k] -= dt) <= 0) { delete p.buffs[k]; this.say(`${BUFFS[k][0]} wears off.`) }
    p.feed = Math.max(0, p.feed - dt / 15); const calm = this.time - this.lastHurt > 6; p.hp = Math.min(this.maxHp, p.hp + dt * this.maxHp * (p.feed > 40 ? 0.007 : p.feed > 0 ? 0.0035 : 0) * (calm ? 1.7 : 0.4))
    if (this.stunned) p.moving = false; else { this.move(dt); this.work(dt); this.turnLock(dt) } this.mobsStep(dt); this.preyStep(dt); this.nodesStep(dt); this.reveal()
    if ((this.tick = (this.tick ?? 0) + dt) > 0.25) { this.tick = 0; const t = this.atTown; if (t && !this.f.met['t' + t]) { this.f.met['t' + t] = true; this.emit('town', { z: t }) } this.checkStory(); this.checkTasks(); this.tidy() }
  }
  get speed() { return 4.9 * (this.buff('phoenix') ? 1.25 : this.buff('swift') ? 1.15 : 1) * (this.p.feed <= 0 ? 0.88 : 1) }
  move(dt) {
    const p = this.p; let d = this.speed * dt; p.moving = false
    if (this.steer) { const [dx, dz] = this.steer, L = Math.hypot(dx, dz), nx = p.x + (dx / L) * d, nz = p.z + (dz / L) * d; p.dir = Math.atan2(dx, dz); if (!W.isBlocked(nx, nz)) { p.x = nx; p.z = nz; p.moving = true } else if (!W.isBlocked(nx, p.z)) { p.x = nx; p.moving = true } else if (!W.isBlocked(p.x, nz)) { p.z = nz; p.moving = true } this.idle = 0; return }
    const a = this.act
    if (a?.kind === 'fight' && a.go && this.path.length && dist(p, a.o) <= this.range() - 0.1) { this.path = []; a.go = false; this.ready(a) }
    while (d > 0 && this.path.length) { const [x, z] = this.path[0], L = Math.hypot(x - p.x, z - p.z); p.moving = true; if (L > 0.01) p.dir = Math.atan2(x - p.x, z - p.z); if (L <= d) { p.x = x; p.z = z; d -= L; this.path.shift() } else { p.x += ((x - p.x) / L) * d; p.z += ((z - p.z) / L) * d; d = 0 } }
    if (p.moving) this.idle = 0; else this.idle += dt
    if (a?.go && !this.path.length) { if (dist(p, this.spot(a.o)) <= this.range() + 0.2) { a.go = false; this.ready(a) } else if ((a.tries = (a.tries ?? 0) + 1) < 40 || a.kind === 'fight') this.approach(); else this.act = null }
  }
  work(dt) {
    const a = this.act; if (this.lock) return
    if (!a) { // swing back at whatever is chewing on you, once you have stopped moving and the ground is safe
      const m = this.foe && this.mobById.get(this.foe); if (m && !m.dead && m.aggro && this.idle > 0.35 && dist(m, this.p) < (MOBS[m.type].acid ? 15 : 9) && this.weapon && !this.marks.some((k) => inMark(k, this.p.x, this.p.z, 0.8) || (this.p.style === 'melee' && inMark(k, m.x, m.z, 0.8)))) this.use('fight', m.id); return
    }
    if (a.go) { if (a.kind === 'fight' && Math.hypot(a.o.x - a.px, a.o.z - a.pz) > 1.2) this.approach(); return }
    if (a.o && a.kind !== 'station') { const at = this.spot(a.o); this.p.dir = Math.atan2(at.x - this.p.x, at.z - this.p.z); if (a.o.live) this.chase(at, dt) }
    if (a.kind === 'beam') { a.t += dt; if (a.t >= a.secs) { const c = W.towns[a.to].slots.portal; this.p.x = c.x + Math.sin(c.rot) * 1.3; this.p.z = c.z + Math.cos(c.rot) * 1.3; this.f.home = a.to; this.act = null; this.emit('beamed'); this.reveal(true) } return }
    if (a.kind === 'talk') { this.f.met[a.id] = true; this.emit('talk', { id: a.id }); this.act = null; for (const [id, t] of Object.entries(this.f.tasks)) if (t.s === 'on' && TASK[id].goal.visit === a.id) this.finishTask(TASK[id]); return }
    if (a.kind === 'station') { this.emit('station', { zone: a.o.zone, st: a.o.st }); this.act = null; return }
    if (a.kind === 'box') { this.act = null; this.startLock(a.o); return }
    if (a.kind === 'gate') { this.openGate(a.id); this.act = null; return }
    if (a.kind === 'grave') { const g = this.f.grave; for (const s of g.items) this.give(s.id, s.n); this.f.grave = null; this.say('You recover your materials.', 'good'); this.emit('sound', { s: 'box' }); this.act = null; return }
    if (a.kind === 'fight') { if (a.o.dead) { this.act = null; return } if (dist(this.p, a.o) > this.range() + (SWING - a.t <= WINDUP ? 1.4 : 0.5)) { this.approach(); return } }
    a.t += dt; if (a.t < this.cycle) return
    if (a.kind === 'craft') { a.t = 0; this.finishCraft(a.id, 1); if (++a.done >= a.n || this.act !== a) { if (this.act === a) this.act = null; return } const why = this.blocker(a.id); if (why) { this.say(why + '.', 'bad'); this.act = null } return }
    a.t = 0; if (a.kind === 'gather') this.gatherHit(a); else if (a.kind === 'fight') this.strike(a.o)
    else if (a.kind === 'study') { const l = a.o; this.act = null; this.say(`${W.LM_NAME[l.id]}. ${W.LM[l.id][1]}`, 'lore'); if (this.f.studied[l.id]) return; this.f.studied[l.id] = true; this.gain('runecraft', XPZ[l.zone] * 7); this.emit('studied', { id: l.id }); this.emit('sound', { s: 'scan' }) }
  }
  /** Keep on the heels of small game, near enough for the snare. */
  chase(at, dt) {
    const p = this.p, L = dist(at, p); if (L < (this.chasing ? 0.95 : 1.25)) { this.chasing = false; return } this.chasing = true
    const s = Math.min(this.speed * dt, L - 0.9), nx = p.x + ((at.x - p.x) / L) * s, nz = p.z + ((at.z - p.z) / L) * s; if (!W.isBlocked(nx, nz)) { p.x = nx; p.z = nz } else if (!W.isBlocked(nx, p.z)) p.x = nx; else if (!W.isBlocked(p.x, nz)) p.z = nz; else return; p.moving = true; this.idle = 0
  }
  /** Small game potters about its home. Being hunted, it bolts after every swoop of the snare, but never far from home. */
  preyStep(dt) {
    const a = this.act; for (const n of this.prey) {
      if (n.back || dist(n, this.p) > 45) { n.live = null; continue } const q = (n.live ??= { x: n.x, z: n.z, tx: n.x, tz: n.z, dir: n.rot, wait: this.rnd() * 2, run: 0, v: 2 }), L = Math.hypot(q.tx - q.x, q.tz - q.z), s = q.v * dt; q.moving = L > 0.02
      if (q.moving) { const k = Math.min(1, s / L); q.dir = Math.atan2(q.tx - q.x, q.tz - q.z); q.x += (q.tx - q.x) * k; q.z += (q.tz - q.z) * k; q.run += Math.min(s, L); continue }
      q.run = 0; if (a?.o === n || (q.wait -= dt) > 0) continue; q.wait = 0.6 + this.rnd() * 1.4; const w = this.rnd() * 6.283, r = this.rnd() * 0.75; this.dart(n, n.x + Math.sin(w) * r, n.z + Math.cos(w) * r, 2.2)
    }
  }
  /** Send it somewhere, if the way there is clear. */
  dart(n, x, z, v) { const q = n.live, L = Math.hypot(x - q.x, z - q.z); const near = (x, z) => W.isBlocked(x - 0.1, z - 0.1) || W.isBlocked(x + 0.1, z - 0.1) || W.isBlocked(x - 0.1, z + 0.1) || W.isBlocked(x + 0.1, z + 0.1) /* wide enough that no corner slips by between two looks */; for (let d = 0.1; d < L + 0.6; d += 0.1) if (near(q.x + ((x - q.x) / L) * d, q.z + ((z - q.z) / L) * d)) return false; if (W.hidden(x, z)) return false; q.tx = x; q.tz = z; q.v = v; return true }
  bolt(n) {
    const q = n.live; if (!q) return; const away = Math.atan2(q.x - this.p.x, q.z - this.p.z), out = Math.hypot(q.x - n.x, q.z - n.z) > 2.6, home = Math.atan2(n.x - q.x, n.z - q.z)
    for (let i = 0; i < 14; i++) { const w = (out ? home : away) + (this.rnd() - 0.5) * (1.6 + i * 0.35), r = 1.9 + this.rnd() * 0.8 - i * 0.08, x = q.x + Math.sin(w) * r, z = q.z + Math.cos(w) * r; if (Math.hypot(x - n.x, z - n.z) < 4 && this.dart(n, x, z, 4.4)) return }
  }
  /** Every swing lands, and half of them bring up two. Thieving asks for a steady hand first, every time. */
  gatherHit(a, clean) {
    const n = a.o, d = NODES[n.type], thief = d.skill === 'thieving'
    if (thief && !clean) return this.startSteal(n, d)
    const at = this.spot(n); this.emit('swing', { kind: d.kind, x: at.x, z: at.z, zone: d.zone }); if (d.kind === 'crit') this.bolt(n)
    if (thief) { this.earn(Math.max(1, VAL[d.zone] * (d.kind === 'folk' ? 0.3 : 0.75) * (0.8 + this.rnd() * 0.4) + 0.5)); if (d.kind === 'folk' ? this.rnd() < 0.05 : this.rnd() < 0.12) this.give(d.kind === 'folk' ? 'badge' : (this.rnd() < 0.5 ? 'gem' : 'dish') + d.zone, 1) }
    else { const k = this.rnd() < 0.5 ? 2 : 1, left = this.add(d.item, k); if (left === k) { this.say('Your pack is full.', 'bad'); this.emit('sound', { s: 'full' }); this.act = null; return } }
    this.gain(d.skill, d.xp * 1.35); this.tally(thief ? 'rob' : 'gather', n.type, 1); if (thief) this.tally('gather', n.type, 1); n.left--
    if (a.want && this.isMet(a.want)) { a.want = this.wanted(n.type); if (!a.want) { this.act = null; this.say(thief ? 'That is enough for now.' : `That is enough ${d.name.toLowerCase()} for now.`, 'good') } }
    if (n.left <= 0) { n.back = this.time + (thief ? WARY : 26 + this.rnd() * 10); if (thief) this.say(d.kind === 'folk' ? 'Those pockets are empty now. Find another, or wait a while.' : 'That is all there is to take for now.'); this.emit('spent', { id: n.id }); this.act = null } // the next one is the player's to choose
  }
  /** How much of the dial is safe when you steal: more with practice, and with a good cloak. */
  mark(d) { return clamp((d.kind === 'stall' ? 0.125 : 0.14) + (this.lv('thieving') - d.level) * 0.004 + (ITEMS[this.p.gear.cloak]?.sneak ?? 0) * 0.5, 0.11, 0.24) }
  caught(d) {
    const fine = Math.min(this.p.gold, Math.round(VAL[d.zone] * 1.2 + 2)), n = Math.min(Math.ceil(this.p.hp) - 1, 2 + d.zone); this.p.gold -= fine; this.p.hp = Math.max(1, this.p.hp - n); this.lastHurt = this.time; this.stunT = this.time + STUN
    this.act = null; this.lock = null; this.emit('caught', { fine }); this.emit('hurt', { n }); this.say(`Caught! You are stunned${fine ? ` and fined ${fine} gold` : ''}.`, 'bad')
  }
  /** What the guide wants from this kind of node right now, or undefined if you are gathering for yourself. */
  wanted(type) { const n = this.guide(); return n?.do === 'gather' && n.need && (n.type === type || n.need.item === NODES[type].item) ? n.need : undefined }
  isMet(w) { return w.item ? this.count(w.item) >= w.n : w.skill ? this.lv(w.skill) >= w.level : (this.f.tasks[w.task]?.s === 'done' || this.f.tasks[w.task]?.n >= w.n) }
  nearest(type, from = this.p, max = 1e9) { let b = null, bd = max; for (const n of this.byType[type]) if (!n.back) { const q = dist(n, from); if (q < bd) { bd = q; b = n } } return b }
  strike(m) {
    const M = MOBS[m.type], st = this.p.style, S = STYLES[st], w = this.weapon, [weak, resist] = this.ward(m), am = this.ammoFor()
    if (S.ammo && !am) { this.say(`You are out of ${S.ammo}s.`, 'bad'); this.emit('sound', { s: 'full' }); if (this.p.gear.sword) this.setStyle('melee'); else this.act = null; return }
    if (!m.aggro) this.rouse(m); m.calm = 0; this.nextHit = this.time + SWING; this.emit('attack', { style: st, id: m.id, tier: am ? +am.at(-1) : 0 })
    let n = (w?.power ?? 2) * (1 + (this.lv('combat') + this.lv(st)) * 0.01) * (0.8 + this.rnd() * 0.4) * 1.3; if (this.buff('fury') || this.buff('phoenix')) n *= 1.25; n *= (1 + (ITEMS[this.p.gear.amulet]?.boost ?? 0)) * (1 + this.perk(st) + this.perk('might'))
    if (am) { n *= clamp(1 + (+am.at(-1) - w.tier) * 0.06, 0.7, 1.06); if (!(S.ammo === 'arrow' && this.rnd() < 0.55)) this.spend(am, 1) }
    const eff = st === weak ? 'weak' : st === resist ? 'resist' : ''; n *= eff === 'weak' ? WEAK : eff ? RESIST : 1
    n = Math.max(1, Math.round(n)); m.hp -= n; this.emit('hit', { id: m.id, n, eff })
    if (m.hp <= 0) this.slay(m, M); else if (M.phases && this.ward(m)[0] !== weak) { const k = this.ward(m)[0]; m.sp = 1; this.emit('ward', { id: m.id, weak: k }); this.say(`His ward shifts! Now he fears ${STYLES[k].weak}.`, 'lore') }
  }
  /** A creature turns on you. Its first big attack comes soon. */
  rouse(m) { m.aggro = true; m.calm = 0; m.sp = MOBS[m.type].boss ? 3 : 2 + this.rnd(); m.turn = 0; if (this.act?.kind === 'fight' && this.act.o !== m) this.stop(); this.foe = m.id; this.emit('aggro', { id: m.id }) }
  slay(m, M) {
    this.peace = this.time + PEACE
    const st = this.p.style; m.dead = this.time + (M.boss ? 240 : 32); m.aggro = false; m.hp = 0; this.marks = this.marks.filter((k) => k.src !== m.id); if (this.act?.o === m) this.act = null; this.foe = null
    this.emit('death', { id: m.id }); const x = XPZ[M.zone] * (M.boss ? 14 : 2.7 + (m.type.endsWith('b') ? 0.7 : 0)); this.gain(st, x); this.gain('vitality', x * 0.55)
    for (const [id, c] of Object.entries(M.drops)) if (this.rnd() < c) this.give(id, 1); if (M.gold) this.earn(M.gold * (M.boss ? 1 : 0.7 + this.rnd() * 0.6))
    if (M.boss) this.say(`${M.name} falls.`, 'good'); this.f.kills[m.type] = (this.f.kills[m.type] ?? 0) + 1; this.tally('kill', m.type, 1, st)
  }
  /** Puts up a building, or finishes one piece of a batch. */
  finishCraft(id, times) {
    const r = RECIPES[id]; for (const [k, n] of Object.entries(r.cost)) this.spend(k, n * times)
    this.gain(r.skill, r.xp * times * 1.12); this.f.made[id] = (this.f.made[id] ?? 0) + times
    if (r.build) { const z = +id.at(-1); if (r.build === 'hearth') { this.f.hearths[z] = true; this.f.home = z } else this.f.oaths[z] = true; this.emit('built', { id, kind: r.build, z }); this.say(r.build === 'hearth' ? `The hearth of ${ZONES[z].town} burns again. Its portal is open.` : `${nameOf(id)} is sworn. ${ZONES[z].town} stands with you, and its traders charge you a tenth less.`, 'good') } else {
      const it = ITEMS[id]
      if (it.kind === 'gear' && (!this.p.gear[it.slot] || ITEMS[this.p.gear[it.slot]].tier < it.tier)) { const old = this.p.gear[it.slot]; this.p.gear[it.slot] = id; if (old) this.p.bank[old] = (this.p.bank[old] ?? 0) + 1; if (it.style && !this.weapon) this.p.style = it.style; this.emit('gear'); this.emit('item', { id, n: 1 }); this.say(`You equip the ${it.name.toLowerCase()}.`, 'good') } else this.give(id, r.n * times)
      this.emit('made', { id }); if (this.isPinned('recipe', id)) this.ticked('recipe', id)
    }
  }
  // -- strongbox locks: a pick sweeps round the dial, and you press as it crosses the notch. Twice. ----------------------------------
  startLock(o) { if (this.f.boxes[o.id]) { this.say('Empty.'); return } this.lock = { o, n: 0, need: 2 }; this.tumbler(); this.emit('sound', { s: 'open' }); this.emit('lock') }
  /** Sets the next notch: at least half a lap away. A better thief gets a wider one, the second is quicker and runs the other way. */
  tumbler() { const l = this.lock; if (l.d) { const wide = this.mark(l.d); Object.assign(l, { at: 0, dir: this.rnd() < 0.5 ? -1 : 1, from: 0.42 + this.rnd() * (0.53 - wide), wide, secs: 1.45 }); return } const wide = 0.115 + clamp((this.lv('thieving') - 3 * l.o.zone) * 0.0025, 0, 0.045); Object.assign(l, { at: 0, dir: l.n % 2 ? -1 : 1, from: 0.5 + this.rnd() * (0.45 - wide), wide, secs: l.n ? 1.3 : 1.6 }) }
  /** A hand in a pocket: one notch, and it comes round quickly. */
  startSteal(o, d) { this.lock = { o, d, n: 0, need: 1 }; this.tumbler(); this.emit('lock', { steal: true }) }
  turnLock(dt) { const l = this.lock; if (!l) return; l.at += dt / l.secs; if (l.at > l.from + l.wide + 0.02) this.jam() }
  /** Press now. True if the pick was in the notch. */
  pick() { const l = this.lock; if (!l || this.stunned || l.at < 0.08) return false; if (l.at < l.from || l.at > l.from + l.wide) { this.jam(); return false } if (l.d) { const a = this.act; this.lock = null; if (a?.o === l.o) { a.t = 0; this.gatherHit(a, true) } return true } this.emit('sound', { s: 'pick' }); this.emit('notch', { n: ++l.n }); if (l.n >= l.need) { this.lock = null; this.openBox(l.o) } else this.tumbler(); return true }
  /** The trap in the lock goes off. */
  jam() { if (this.lock.d) return this.caught(this.lock.d); const z = this.lock.o.zone, n = Math.min(Math.ceil(this.p.hp) - 1, Math.round(this.maxHp * 0.16) + z); this.lock = null; this.p.hp = Math.max(1, this.p.hp - n); this.lastHurt = this.time; this.stunT = this.time + LOCKED; this.emit('jam'); this.emit('hurt', { n }); this.say('The lock bites back! You are stunned for a moment. The box is still shut.', 'bad') }
  openBox(o) {
    this.f.boxes[o.id] = true; const z = o.zone, n = Object.keys(this.f.boxes).length
    this.earn(VAL[z] * 8 + 10); this.give('gem' + z, 1); this.give(z > 1 ? 'bar' + (z - 1) : 'rope', 3); this.give(z > 1 ? 'dish' + (z - 1) : 'potion1', 2); this.gain('thieving', XPZ[z] * 4); this.say('You spring the lock of a royal strongbox.', 'good'); this.say(LOGS[(n - 1) % LOGS.length], 'lore'); this.emit('sound', { s: 'box' }); this.emit('box', { id: o.id })
  }
  openGate(n) {
    if (this.f.gates[n]) return; const key = 'key' + n, q = STORY.find((s) => s.goal.gate === n), low = this.missing(q)
    if (!this.count(key)) { this.say(`You need the ${nameOf(key).toLowerCase()} to pass.`, 'bad'); this.emit('sound', { s: 'full' }); return }
    if (low.length) { this.say(`You are not ready: needs ${low.map(([s, l]) => `${skillName(s)} ${l}`).join(', ')}.`, 'bad'); this.emit('sound', { s: 'full' }); return }
    this.f.gates[n] = true; W.setGate(n, true); this.emit('gate', { n }); this.say(`The way to ${ZONES[n + 1].name} is open.`, 'good')
  }
  crown() { const s = STORY[this.f.step]; if (!s?.goal.crown || this.missing(s).length || dist(W.towns[1].slots.hearth, this.p) > 4.5) return false; this.f.won = true; this.f.wonAt = this.time; this.f.step = STORY.length; this.spend('boss7', Math.min(1, this.has('boss7'))); this.emit('won'); return true }

  nodesStep() { if ((this.nt = (this.nt ?? 0) + 1) % 5) return; for (const n of this.nodes) if (n.back && n.back < this.time) { n.back = 0; n.left = this.hits(n); this.emit('grown', { id: n.id }) } }
  hurt(n, src, big) {
    n *= (1 - this.armour / (this.armour + 60)) * (1 - this.perk('guard')); if (this.buff('stone')) n *= 0.65; else if (this.buff('guard')) n *= 0.75
    n = Math.max(1, Math.round(n)); this.p.hp -= n; this.lastHurt = this.time; this.emit('hurt', { n, big }); if (src && !this.act && !this.foe) this.foe = src.id
    if (this.act && ['gather', 'study', 'craft'].includes(this.act.kind) && src) this.foe = src.id
    if (this.p.hp <= 0) this.die()
  }
  die() {
    this.f.deaths++; const lost = this.p.pack.filter((s) => ['material', 'raw food', 'part', 'trade good'].includes(ITEMS[s.id].kind)); this.p.pack = this.p.pack.filter((s) => !lost.includes(s))
    if (lost.length) { const old = this.f.grave; this.f.grave = { x: this.p.x, z: this.p.z, items: old ? [...old.items, ...lost] : lost } }
    this.emit('died', { lost: lost.length }); this.stop(); this.foe = null; for (const m of this.mobs) if (!m.dead) this.settle(m); this.marks = []
    const c = this.f.home ? W.towns[this.f.home].slots.portal : { ...W.START, rot: 0 }; this.p.x = c.x + Math.sin(c.rot) * 1.3; this.p.z = c.z + Math.cos(c.rot) * 1.3; this.p.hp = this.maxHp; this.p.feed = Math.max(30, this.p.feed); this.lastHurt = -99; this.reveal(true)
  }
  /** Back at its post, unhurt, the fight forgotten. */
  settle(m) { Object.assign(m, { hp: m.max, x: m.hx, z: m.hz, tx: m.hx, tz: m.hz, aggro: false, home: false, wind: false, stuck: 0, calm: 0, spat: 0 }) }
  mobsStep(dt) {
    const p = this.p; let busy = !!this.rival || this.time < (this.peace ?? 0)
    for (const m of this.mobs) {
      const M = MOBS[m.type]
      if (m.dead) { if (this.time > m.dead) { Object.assign(m, { dead: 0, hp: m.max, x: m.hx, z: m.hz, aggro: false, home: false }); this.emit('spawn', { id: m.id }) } continue }
      const d = dist(m, p); m.moving = false; if (d > 34 && !m.aggro) { if (m.home || m.hp < m.max) this.settle(m); continue }
      if (!busy && !m.aggro && !m.home && M.sight && !(this.act?.kind === 'fight' && this.act.o !== m && dist(this.act.o, p) < 10) && d < M.sight && (M.boss ? this.f.step >= STORY.findIndex((s) => s.goal.kill === m.type) || d < 5 : this.lv('combat') < M.level + 9) && !this.f.won && !this.atTown) { busy = true; this.rouse(m) }
      const go = (x, z, v) => { const L = Math.hypot(x - m.x, z - m.z); if (L < 0.05) return true; const s = Math.min(L, v * dt), nx = m.x + ((x - m.x) / L) * s, nz = m.z + ((z - m.z) / L) * s; m.dir = Math.atan2(x - m.x, z - m.z); if (M.boss || !W.isBlocked(nx, nz)) { m.x = nx; m.z = nz } else if (!W.isBlocked(nx, m.z) && Math.abs(x - m.x) > 0.2) m.x = nx; else if (!W.isBlocked(m.x, nz) && Math.abs(z - m.z) > 0.2) m.z = nz; else { m.stuck += dt; return false } m.moving = true; return L <= s }
      if (m.home) { m.hp = Math.min(m.max, m.hp + m.max * dt * (M.boss ? 0.04 : 0.3)); m.stuck = Math.max(0, m.stuck); if (go(m.hx, m.hz, 4.5) || m.stuck > 2) { m.x = m.hx; m.z = m.hz; m.home = false; m.stuck = 0 } continue }
      if (m.aggro) {
        const lead = Math.hypot(m.x - m.hx, m.z - m.hz); if (lead > (M.boss ? 30 : 17) || d > (M.boss ? 26 : 20) || m.stuck > 4 || this.f.won) { m.aggro = false; m.home = true; m.stuck = 0; continue }
        if (m.spat > 0) { m.spat -= dt; if (m.spat <= 0) this.hurt(M.dmg * (0.85 + this.rnd() * 0.3), m) }
        const tele = this.marks.some((k) => k.src === m.id && k.hold), sp = M.also && m.turn % 2 ? M.also : this.ward(m)[2]
        if (!tele && d < (M.acid ? M.range : 9.5)) { m.sp -= dt; if (m.sp <= 0) { this.special(m, M, sp); m.turn++; m.sp = M.often ?? (M.boss ? 3.4 : 4.2); continue } }
        if (tele) { m.wind = true; continue } m.wind = false
        const reach = M.range + 0.35; if (d > reach) { if (M.speed) go(p.x, p.z, M.speed * 1.25); m.hit = Math.max(m.hit, 0.5) } else { m.dir = Math.atan2(p.x - m.x, p.z - m.z); m.stuck = 0; m.hit -= dt; if (m.hit <= 0) { m.hit = M.rate; if (M.acid) { m.spat = SPIT; this.emit('acid', { id: m.id }); continue } this.emit('bite', { id: m.id }); if (this.rnd() < 0.72) this.hurt(M.dmg * (0.7 + this.rnd() * 0.6), m); else this.emit('hurt', { n: 0 }) } }
        if (!M.speed && d > M.range) { m.calm = (m.calm ?? 0) + dt; if (m.calm > 4) { m.aggro = false; m.home = true } }
        continue
      }
      if (this.act?.kind === 'fight' && this.act.o === m && d < 9) { m.dir = Math.atan2(p.x - m.x, p.z - m.z); continue } // it has seen you coming and holds its ground
      if (!M.boss) { m.wait -= dt; if (m.wait <= 0) { if (go(m.tx, m.tz, 1.1) || m.stuck > 0.6) { m.stuck = 0; m.wait = 2 + this.rnd() * 5; m.tx = m.hx + (this.rnd() - 0.5) * 7; m.tz = m.hz + (this.rnd() - 0.5) * 7 } } }
    }
    for (const k of this.marks) {
      k.t += dt; if (k.follow && k.t < 0.05) { k.x = p.x; k.z = p.z } if (k.t < k.dur || k.done) continue
      const m = this.mobById.get(k.src), hit = inMark(k, p.x, p.z); k.done = true; this.emit('boom', { x: k.x, z: k.z, r: k.r, len: k.len, dir: k.dir, hit, acid: MOBS[m.type].acid }); if (hit) this.hurt(k.dmg, m, true)
      if (k.dash && !m.dead) { const lane = k.shape === 'lane', L = lane ? k.len - 0.6 : Math.max(0, dist(m, k) - 1), a = lane ? k.dir : Math.atan2(k.x - m.x, k.z - m.z); for (let s = 0; s < L; s += 0.25) { const x = m.x + Math.sin(a) * 0.25, z = m.z + Math.cos(a) * 0.25; if (W.isBlocked(x, z)) break; m.x = x; m.z = z } }
    }
    this.marks = this.marks.filter((k) => !k.done)
  }
  special(m, M, kind) {
    const p = this.p, add = (x, z, r, dur, mult, more = {}) => this.marks.push({ x, z, r, t: 0, dur: dur * ease, dmg: force * mult, src: m.id, hold: true, ...more }), at = Math.atan2(p.x - m.x, p.z - m.z), big = M.boss ? 1.35 : 1
    // a big attack is measured against the health somebody of its level has: good armour softens it, but nobody shrugs it off
    const ease = M.zone === 1 ? 1.15 : 1, force = (20 + 2.3 * M.level) * (M.boss ? 0.6 : M.level < 2 ? 0.34 : 0.5); m.dir = at; this.emit('sound', { s: 'warn' })
    if (kind === 'pounce') add(p.x, p.z, 1.8 * big, 1.1, 1, { dash: true })
    if (kind === 'rush') add(m.x, m.z, 1.05 * big, 1.15, 1, { shape: 'lane', dir: at, len: Math.max(6, dist(m, p) + 2.5) * (M.boss ? 1.25 : 1), dash: true })
    if (kind === 'sweep') add(m.x, m.z, M.boss ? 5 : 3.4, 1.15, 1, { shape: 'arc', dir: at, half: 1.15 })
    if (kind === 'spit') { add(p.x, p.z, 1.7, 1.15, 0.75); add(p.x, p.z, 1.7, 1.1, 0.75, { t: -0.75, follow: true }) }
    if (kind === 'slam') add(m.x, m.z, 2.7 * big, 1.25, 1); if (kind === 'charge') add(p.x, p.z, 2.4, 1.25, 1, { dash: true })
    if (kind === 'spores') { add(p.x, p.z, 2.1, 1.3, 1, { hold: false }); for (let i = 0; i < 4; i++) { const a = this.rnd() * 6.28, r = 2.5 + this.rnd() * 3; add(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 1.8, 1.4 + i * 0.15, 0.9, { hold: false }) } }
    if (kind === 'volley') for (let i = 0; i < 3; i++) add(p.x + (this.rnd() - 0.5) * i * 3, p.z + (this.rnd() - 0.5) * i * 3, 1.9, 1.25 + i * 0.45, 0.85, { hold: false })
    if (kind === 'downpour') for (let i = 0; i < 6; i++) { const w = i >> 1; const a = this.rnd() * 6.28, r = i % 2 ? 3 + this.rnd() * 1.8 : w * 1.3 * this.rnd(); add(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 1.9, 1.25 + w * 0.5, 0.42, { hold: false }) }
    if (kind === 'quake') add(m.x, m.z, 5, 1.8, 1.1)
  }

  // -- fog of war ------------------------------------------------------------------------------------------------------------
  reveal(force) {
    const cx = (this.p.x / 2) | 0, cz = (this.p.z / 2) | 0; if (!force && cx === this.rx && cz === this.rz) return; this.rx = cx; this.rz = cz; const R = 7.5
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d > R + 0.5) continue; const x = cx + i, z = cz + j; if (x < 0 || z < 0 || x >= SEEN || z >= SEEN) continue; const v = Math.round(255 * clamp((R + 0.5 - d) / 1.6, 0, 1)), k = z * SEEN + x; if (v > this.seen[k]) { this.seen[k] = v; this.seenDirty = true } }
    const z = W.zoneAt(this.p.x, this.p.z); if (z !== this.zone) { this.zone = z; const first = !this.f.zones[z]; this.f.zones[z] = true; this.emit('zone', { z, first }) }
  }
  isSeen(x, z) { const k = ((z / 2) | 0) * SEEN + ((x / 2) | 0); return this.seen[k] > 90 }

  // -- quests ---------------------------------------------------------------------------------------------------------------
  tally(kind, type, n, style) { const s = STORY[this.f.step]; if ((kind === 'kill' || kind === 'rob') && s?.goal[kind] === type && (!s.goal.style || s.goal.style === style)) this.f.count += n; for (const [id, t] of Object.entries(this.f.tasks)) if (t.s === 'on' && TASK[id].goal[kind] === type) t.n += n }
  /** [how far, out of] for a goal. */
  progress(g, n) {
    if (g.item) return [Math.min(g.n, this.count(g.item)), g.n]; if (g.hearth) return [this.f.hearths[g.hearth] ? 1 : 0, 1]; if (g.oath) return [this.f.oaths[g.oath] ? 1 : 0, 1]
    if (g.kill || g.gather || g.rob) return [Math.min(g.n, n ?? 0), g.n]; if (g.talk) return [this.f.met[g.talk] ? 1 : 0, 1]; if (g.gate) return [this.f.gates[g.gate] ? 1 : 0, 1]; if (g.dawn) return [['sword', 'bow', 'staff'].some((s) => this.tier(s) === 8 || this.has(s + 8)) ? 1 : 0, 1]
    if (g.tasks) return [Math.min(g.n, TASKS.filter((t) => t.zone === g.tasks && this.f.tasks[t.id]?.s === 'done').length), g.n]
    if (g.deliver) return [Math.min(g.n, this.count(g.deliver)), g.n]; if (g.study) return [Math.min(g.n, W.landmarks.filter((l) => l.zone === g.study && this.f.studied[l.id]).length), g.n]; if (g.boxes) return [Math.min(g.n, W.boxes.filter((q) => q.zone === g.boxes && this.f.boxes[q.id]).length), g.n]
    return [0, 1]
  }
  missing(s) { return Object.entries(s.req).filter(([k, l]) => this.lv(k) < l) }
  checkStory() {
    const s = STORY[this.f.step]; if (!s || s.goal.crown) return; const [a, b] = this.progress(s.goal, this.f.count); if (a < b || this.missing(s).length) return
    this.f.step++; this.f.count = 0; const nx = STORY[this.f.step]; if (nx?.goal.kill?.startsWith('b') && this.f.kills[nx.goal.kill]) this.f.count = 1
    this.earn(6 * s.ch + 2); for (const k of Object.keys(s.req)) if (SKILLS[k]) this.gain(k, XPZ[s.ch] * 4); this.emit('step', { done: s, next: nx, chapter: nx && nx.ch !== s.ch ? nx.ch : 0 })
  }
  finishTask(t) { this.f.tasks[t.id].s = 'done'; for (const [k, n] of Object.entries(t.reward.xp)) this.gain(k, n); this.earn(t.reward.gold); this.emit('task', { id: t.id, s: 'done' }); this.say(`Quest done: ${t.title}. +${t.reward.gold} gold.`, 'good'); this.unpin('task', t.id) }
  /** Things you keep an eye on, besides the story. The tracked one is what the arrow follows. */
  isPinned(kind, id) { return this.pins.some((p) => p.kind === kind && p.id === id) }
  pin(kind, id) { if (!this.isPinned(kind, id)) { this.pins.push({ kind, id }); if (this.pins.length > PINS) { const o = this.pins.find((p) => !(p.kind === this.track.kind && p.id === this.track.id)); this.pins.splice(this.pins.indexOf(o), 1) } } }
  unpin(kind, id) { this.pins = this.pins.filter((p) => p.kind !== kind || p.id !== id); if (this.track.kind === kind && this.track.id === id) this.track = { kind: 'story' } }
  follows(kind, id) { if (kind === 'recipe' && ITEMS[id]?.kind === 'gear' && this.owns(id)) { this.say('You already have that, or better.'); return } this.track = kind === 'story' ? { kind } : { kind, id }; if (kind !== 'story') this.pin(kind, id) }
  checkTasks() { for (const [id, q] of Object.entries(this.f.tasks)) if (q.s === 'on' && !TASK[id].goal.deliver && !TASK[id].goal.visit) { const [a, b] = this.progress(TASK[id].goal, q.n); if (a >= b) this.finishTask(TASK[id]) } }

  // -- the guide: turns any goal into the very next thing to do, and where -------------------------------------------------------
  /** { do, x, z, text, ... } for whatever is tracked. */
  guide(t = this.track) {
    let g = null
    if (t.kind === 'task') g = this.taskNext(TASK[t.id]); else if (t.kind === 'skill') g = this.train(t.id, 99); else if (t.kind === 'recipe') g = this.recipeNext(t.id); else if (t.kind === 'item') g = this.findItem(t.id, Infinity, 1)
    if (t.kind === 'story') { const s = STORY[this.f.step]; g = s ? this.storyNext(s) : null }
    return g
  }
  recipeNext(id) { const r = RECIPES[id]; if (r.build) return this.blocker(id)?.startsWith('Already') ? null : this.make(id, 1, 0); return ITEMS[id].kind === 'gear' && this.owns(id) ? null : this.make(id, 1, 0) }
  /** Everything still to be found or made for a job, right down to the raw materials, after using up what you have. */
  shopping(cost) {
    const short = {}, left = {}, add = (id, n, deep) => {
      if (id === 'gold' || deep > 14) return; left[id] ??= this.count(id); const use = Math.min(left[id], n); left[id] -= use; n -= use; if (n <= 0) return
      short[id] = (short[id] ?? 0) + n; const r = RECIPES[id]; if (!r) return; const t = Math.ceil(n / r.n); left[id] += t * r.n - n; for (const [k, c] of Object.entries(r.cost)) add(k, c * t, deep + 1)
    }; for (const [k, n] of Object.entries(cost)) add(k, n, 0); return short
  }
  /** One step of a bigger job, asking for enough for the whole of it, so that you do not have to come back for more. */
  inFull(q, cost) {
    if (!q?.many || q.train) return q; const short = this.shopping(cost)
    // nothing is half made on the way: everything that has to be found is found before the first of it goes to a forge or a bench
    if (q.do === 'craft') { const raw = Object.keys(short).find((k) => !RECIPES[k]); if (raw) { const n = this.count(raw) + short[raw], g = this.needing(this.findItem(raw, n, 1), { item: raw, n }); if (g && g.do !== 'none') return g } }
    const t = q.do === 'craft' ? Math.ceil((short[q.id] ?? 0) / RECIPES[q.id].n) * RECIPES[q.id].n : short[q.item] ?? 0; if (t <= q.many || (q.do === 'craft' && this.canTimes(q.id) * RECIPES[q.id].n < t)) return q
    return { ...q, many: t, text: q.text.replace(q.many, t), ...(q.do === 'craft' ? { times: t / RECIPES[q.id].n } : q.need ? { need: { item: q.item, n: this.count(q.item) + t } } : {}) }
  }
  storyNext(s) {
    const g = s.goal, [a, b] = this.progress(g, this.f.count), low = this.missing(s), first = g.kill?.startsWith('b') || g.gate
    if (low.length && (first || a >= b)) { if (g.gate) { const pre = this.needItem('key' + g.gate, 1, 0); if (pre) return pre } return this.train(low[0][0], low[0][1]) }
    if (a >= b) return null
    if (g.item) return this.needItem(g.item, g.n, 0); if (g.hearth) return this.make('hearth' + g.hearth, 1, 0); if (g.oath) return this.make('oath' + g.oath, 1, 0)
    if (g.dawn) return this.make({ melee: 'sword8', ranging: 'bow8', magic: 'staff8' }[this.p.style], 1, 0)
    if (g.kill) return this.provisions(g.kill) ?? this.hunt(g.kill, g.style); if (g.rob) return this.pickFrom(g.rob, 0, undefined, b - a); if (g.talk) return this.visit(g.talk, `Talk to ${NPCS[g.talk].name}`)
    if (g.tasks) { const mine = TASKS.filter((t) => t.zone === g.tasks && this.f.tasks[t.id]?.s !== 'done'), on = mine.filter((t) => this.f.tasks[t.id]?.s === 'on'); if (on.length < b - a) return this.asker(g.tasks); return this.taskNext(on[0]) }
    if (g.gate) { const q = this.needItem('key' + g.gate, 1, 0); return q ?? { do: 'gate', id: g.gate, ...this.pt(W.GATES[g.gate]), text: `Open the way to ${ZONES[g.gate + 1].name}` } }
    if (g.crown) return { do: 'crown', ...this.pt(W.towns[1].slots.hearth), text: 'Carry the Hollow Crown to the hearth of Thistlewick' }
  }
  /** The nearest person in a town with a quest you have not taken. */
  asker(z) { const l = this.offers(z).map((t) => W.npcs.find((n) => n.id === t.npc)).sort((a, b) => dist(a, this.p) - dist(b, this.p)); return this.visit(l[0].id, `Ask ${NPCS[l[0].id].name} about a quest`) }
  pt(o) { return { x: o.x, z: o.z } }
  visit(id, text) { return { do: 'talk', id, ...this.pt(W.npcs.find((n) => n.id === id)), text } }
  taskNext(t) {
    const q = this.f.tasks[t.id], g = t.goal; if (q?.s === 'done') return null; if (!q) return this.visit(t.npc, `Ask ${NPCS[t.npc].name} about a quest`)
    if (g.deliver) return this.needItem(g.deliver, g.n, 0) ?? this.visit(t.npc, `Bring ${g.n} ${nameOf(g.deliver)} to ${NPCS[t.npc].name}`)
    if (g.kill) return this.packed(g.kill) ?? this.hunt(g.kill); if (g.gather || g.rob) return this.needing(this.pickFrom(g.gather ?? g.rob, 0, undefined, g.n - q.n), { task: t.id, n: g.n }); if (g.visit) return this.visit(g.visit, `Find ${NPCS[g.visit].name} in ${ZONES[NPCS[g.visit].zone].town}`)
    const near = (l) => l.sort((a, b) => dist(a, this.p) - dist(b, this.p))[0]
    if (g.study) { const l = near(W.landmarks.filter((o) => o.zone === g.study && o.study && !this.f.studied[o.id] && !(!this.f.kills['b' + g.study] && o.id === W.LANDMARKS[g.study][0]))); return l && { do: 'study', id: l.id, ...this.pt(l), text: `Look closely at ${W.LM_NAME[l.id]}` } }
    if (g.boxes) { const l = near(W.boxes.filter((o) => o.zone === g.boxes && !this.f.boxes[o.id])); return l && { do: 'box', id: l.id, ...this.pt(l), text: 'Open a royal strongbox' } }
  }
  /** Before a boss the guide makes sure you have the zone's weapon and armour, and something to eat. */
  provisions(type) {
    const M = MOBS[type], b = this.mobs.find((m) => m.type === type); if (!M.boss) return this.packed(type); if (b.aggro || dist(b, this.p) < 25) return null
    const S = STYLES[M.weak], ready = (q, id) => q && !(q.do === 'fight' && MOBS[q.mob].level >= M.level + 3) ? { ...q, text: `Get ready for a boss: ${nameOf(id).toLowerCase()}. ${q.text}` } : null
    for (const slot of [S.slot, 'body', 'helm']) {
      // the weapon this land's own metal or wood makes, if you can make it or nearly can; failing that, the one before it
      const up = slot + (M.zone + 1), best = slot === S.slot && M.zone < 7 && this.lv(RECIPES[up].skill) >= RECIPES[up].level - 2, t = M.zone + (best ? 1 : 0), id = slot + t, r = RECIPES[id]; if (this.tier(slot) >= t || (!best && this.lv(r.skill) < r.level)) continue
      if (this.has(id)) return { do: 'equip', id, x: this.p.x, z: this.p.z, here: true, text: `Equip your ${nameOf(id).toLowerCase()} from the pack or bank` }
      const q = ready(this.inFull(this.make(id, 1, 1), r.cost), id); if (q) return q
    }
    if (S.ammo && this.p.gear[S.slot] && this.ammoLeft(M.weak) < 40) { const q = this.ammoNext(M.weak, 60, 1), g = ready(q, q?.id && RECIPES[q.id] ? q.id : S.ammo + '1'); if (g) return g }
    return this.packed(type)
  }
  /** Fights are hard: before setting out for one, have something to eat with you. */
  packed(type) {
    const M = MOBS[type], want = M.acid ? 8 : M.boss ? 6 : 3, isFood = (id) => ITEMS[id].kind === 'food', n = this.p.pack.reduce((a, s) => a + (isFood(s.id) ? s.n : 0), 0); if ((!this.f.hearths[1] && !M.boss) || n >= want || this.rival || this.mobs.some((m) => m.type === type && !m.dead && dist(m, this.p) < 25)) return null
    const say = `Bring food to ${M.boss ? 'a boss' : 'the fight'} (${n}/${want}).`, best = Object.keys(this.p.bank).filter((id) => this.p.bank[id] > 0 && isFood(id)).sort((a, b) => ITEMS[b].heal - ITEMS[a].heal)[0]; if (best) { const b = this.stationsOf('bank').sort((a, b) => this.eta(a) - this.eta(b))[0]; if (b) return { do: 'bank', id: best, x: b.x, z: b.z, text: `${say} Take some from your bank` } }
    let z = this.reachZone; while (z > 1 && (this.lv('cooking') < RECIPES['grill' + z].level || !this.toolsFor('grill' + z))) z--
    const g = this.make('grill' + z, want + 2 - n, 1); return g && { ...g, text: `${say} ${g.text}` }
  }
  /** How to come by more arrows or runes. */
  ammoNext(style, n, depth = 0) { const S = STYLES[style]; let t = Math.max(1, Math.min(this.reachZone, this.tier(S.slot))); while (t > 1 && (this.lv(RECIPES[S.ammo + t].skill) < RECIPES[S.ammo + t].level || !this.toolsFor(S.ammo + t))) t--; const id = S.ammo + t, k = Math.ceil(n / RECIPES[id].n), q = this.make(id, k, depth + 1); return q?.id === id ? q : this.inFull(q, Object.fromEntries(Object.entries(RECIPES[id].cost).map(([i, c]) => [i, c * k]))) }
  hunt(type, style) {
    const M = MOBS[type], st = style ?? this.bestStyle(type) ?? 'melee', S = STYLES[st]; if (!this.p.gear[S.slot]) return this.make(S.slot + '1', 1, 1); if (S.ammo && this.ammoLeft(st) < 6) { const q = this.ammoNext(st, 30, 1); if (q && q.do !== 'fight') return q }
    let b = null, bd = 1e9; for (const m of this.mobs) if (m.type === type) { const d = dist(m, this.p) + (m.dead ? 60 : 0); if (d < bd) { bd = d; b = m } }
    return { do: 'fight', id: b.id, mob: type, style: st, ...this.pt(b), text: `Defeat ${M.boss ? M.name : `a ${M.name.toLowerCase()}`}${style ? ` with ${STYLES[style].weak}` : ''}` }
  }
  pickFrom(type, depth, item, many = 0) {
    const d = NODES[type], g = GATHER[d.kind]
    if (this.lv(d.skill) < d.level) return this.train(d.skill, d.level, depth + 1)
    if (g.tool && this.tier(g.tool) < d.tier) { const T = [d.tier, d.tier + 1].find((t) => RECIPES[g.tool + t]); return this.make(g.tool + T, 1, depth + 1) }
    const n = this.nearest(type) ?? this.byType[type].reduce((a, b) => (a.back < b.back ? a : b)); return { do: 'gather', id: n.id, type, skill: d.skill, ...this.pt(n), item, many, text: item === 'gold' ? `Earn ${many} more gold: sell goods, do quests, or pick pockets` : d.skill === 'thieving' ? `${g.verb} ${d.kind === 'folk' ? 'a ' : ''}${d.name.toLowerCase()}${many ? ` (${many} to go)` : ''}` : item && nameOf(item) !== d.name ? `${g.verb} ${d.name.toLowerCase()} for ${many ? many + ' ' : ''}${nameOf(item).toLowerCase()}` : `${g.verb} ${many ? many + ' ' : ''}${d.name.toLowerCase()}` }
  }
  /** Notes on a gathering job what it is for, so you can stop when you have it. The innermost reason wins. */
  needing(q, need) { return q?.do === 'gather' && !q.need ? { ...q, need } : q }
  /** Can the guide lead you to this out in the world, in a land you have reached? */
  canSeek(id) { return !RECIPES[id] && ['material', 'raw food', 'part'].includes(ITEMS[id]?.kind) && (SOURCES[id] ?? []).some((s) => (s.node ? NODES[s.node] : MOBS[s.mob]).zone <= this.reachZone) }
  needItem(id, n, depth) { const q = this.needing(this.findItem(id, n, depth), { item: id, n }); return depth ? q : this.inFull(q, { [id]: n }) }
  findItem(id, n, depth) {
    const short = n === Infinity ? 0 : n - this.count(id); if (n !== Infinity && short <= 0) return null; if (depth > 14) return null // Infinity: just show the way, for as long as you like
    if (RECIPES[id]) return this.make(id, Math.ceil(short / RECIPES[id].n), depth + 1)
    if (id === 'gold') { const q = n - this.p.gold > 25 && this.paidWork(); if (q) return { ...q, many: 0, text: `Earn ${short} more gold with a quest. ${q.text}` }; const best = Object.values(NODES).filter((d) => d.kind === 'folk' && d.zone <= this.reachZone && d.level <= this.lv('thieving')).sort((a, b) => b.zone - a.zone)[0]; return this.pickFrom(best.id, depth, id, short) }
    const src = SOURCES[id] ?? [], can = src.filter((s) => (s.node ? NODES[s.node].zone : MOBS[s.mob].zone) <= this.reachZone)
    const nodes = can.filter((s) => s.node && this.lv(NODES[s.node].skill) >= NODES[s.node].level); if (nodes.length) { let b = null, bd = 1e9; for (const s of nodes) { const q = this.nearest(s.node); if (q && this.eta(q) < bd) { bd = this.eta(q); b = s.node } } return this.pickFrom(b ?? nodes[0].node, depth, id, short) }
    const mobs = can.filter((s) => s.mob).sort((a, b) => MOBS[a.mob].level - MOBS[b.mob].level); if (mobs.length) { const q = this.hunt((mobs.findLast((s) => MOBS[s.mob].level <= this.lv('combat') + 1 && !MOBS[s.mob].boss) ?? mobs[0]).mob); return q.do === 'fight' ? { ...q, item: id, many: short, text: `${q.text} for ${short ? short + ' ' : ''}${nameOf(id).toLowerCase()}` } : q }
    if (can.length) return this.pickFrom(can[0].node, depth, id, short); return { do: 'none', x: this.p.x, z: this.p.z, text: `${nameOf(id)} is found in a later zone` }
  }
  /** A quest worth doing for the money: one you have, or one somebody near is waiting to give you, that you are already good enough for. */
  paidWork() {
    if (this.earning) return null; const able = ({ goal: g }) => { const i = g.deliver, d = NODES[g.gather ?? g.rob]; if (g.rob || g.boxes) return false; if (g.kill) return MOBS[g.kill].level <= this.lv('combat') + 1; if (d) return this.lv(d.skill) >= d.level; if (i && RECIPES[i]) return this.lv(RECIPES[i].skill) >= RECIPES[i].level; return true }
    const l = TASKS.filter((t) => t.zone <= this.reachZone && this.f.met['t' + t.zone] && this.f.tasks[t.id]?.s !== 'done' && able(t)).sort((a, b) => (this.f.tasks[b.id] ? 1 : 0) - (this.f.tasks[a.id] ? 1 : 0) || b.zone - a.zone)
    this.earning = true; try { for (const t of l) { const q = this.taskNext(t); if (q && q.do !== 'none') return q } } finally { this.earning = false } return null
  }
  make(id, times, depth) {
    const r = RECIPES[id]; if (depth > 14) return null
    if (this.lv(r.skill) < r.level) return this.train(r.skill, r.level, depth + 1)
    if (r.at && !r.build && !this.stationsOf(r.at).length) return this.visit('n1', 'Follow the road to Thistlewick: it has a ' + STATIONS[r.at].name.toLowerCase())
    if (r.build === 'oath' && !this.f.hearths[+id.at(-1)]) return this.make('hearth' + id.at(-1), 1, depth + 1)
    const cost = Object.entries(r.cost).sort((a, b) => (a[0] === 'gold') - (b[0] === 'gold') || (RECIPES[b[0]] ? 1 : 0) - (RECIPES[a[0]] ? 1 : 0)); for (const [k, n] of cost) { const s = this.needItem(k, n * times, depth + 1); if (s) return depth ? s : this.inFull(s, r.cost) }
    const at = r.build ? this.siteOf(id) : r.at ? this.stationsOf(r.at).sort((a, b) => this.eta(a) - this.eta(b))[0] : null
    const many = r.build ? 0 : times * r.n, q = { do: 'craft', id, times, many, build: !!r.build, x: at?.x ?? this.p.x, z: at?.z ?? this.p.z, here: !at, text: r.build === 'hearth' ? `Light the ${nameOf(id)}` : r.build ? `Swear ${nameOf(id)} at the hearth` : `Make ${many > 1 ? many + ' ' : ''}${nameOf(id).toLowerCase()}${at ? ` at ${/^[aeiou]/i.test(STATIONS[r.at].name) ? 'an' : 'a'} ${STATIONS[r.at].name.toLowerCase()}` : ` (${SKILLS[r.skill].name} skill)`}` }; return q
  }
  train(skill, level, depth = 0) {
    const L = this.lv(skill), tag = (g) => g && { ...this.needing(g, { skill, level }), train: skill, level, text: g.train ? g.text : `${g.text} (${skillName(skill)} ${L}${level < 99 ? ` → ${level}` : ''})` }; if (depth > 14) return null
    if (skill === 'combat' || skill === 'vitality' || STYLES[skill]) { const C = this.lv('combat'), best = Object.values(MOBS).filter((m) => !m.boss && m.zone <= this.reachZone && m.level <= C + 2 && m.resist !== skill).sort((a, b) => b.level - a.level)[0] ?? MOBS.m1a; return tag(this.hunt(best.id, STYLES[skill] ? skill : undefined)) }
    const kinds = Object.entries(GATHER).filter(([, g]) => g.skill === skill)
    if (kinds.length) { const ok = Object.values(NODES).filter((n) => n.skill === skill && n.zone <= this.reachZone && n.level <= L && (!GATHER[n.kind].tool || this.tier(GATHER[n.kind].tool) >= n.tier || this.canTool(GATHER[n.kind].tool, n.tier))).map((n) => [n, skill === 'thieving' ? this.worth(n) : n.xp]).sort((a, b) => b[1] - a[1])[0]?.[0]; return tag(ok ? this.pickFrom(ok.id, depth) : this.pickFrom(Object.keys(NODES).find((k) => NODES[k].skill === skill), depth)) }
    const pick = (z) => ({ cooking: 'grill', smithing: 'bar', crafting: 'trink', fletching: 'arrow', alchemy: 'potion' })[skill] + z; let id = null
    // with no level asked for, aim a few ahead and keep to it until it is reached
    if (level > 50 && !(this.aim[skill] > L)) this.aim[skill] = Math.min(50, L + 3)
    const goal = level > 50 ? this.aim[skill] : level, times = (id, to = goal) => Math.max(1, Math.ceil((xpFor(to) - this.p.xp[skill]) / RECIPES[id].xp - 1e-6))
    // the best thing you can make; but if you already hold enough of a humbler one to finish the job, stay with that
    for (let z = this.reachZone; z > 0; z--) { const q = pick(z); if (RECIPES[q].level > L) continue; if (this.canTimes(q) >= Math.min(99, times(q))) { id = q; break } if (!id && this.toolsFor(q)) id = q }
    const first = skill === 'crafting' && L < 2; if (!id || first) id = skill === 'crafting' ? 'rope' : pick(1)
    const n = times(id, first ? 2 : goal), cost = Object.fromEntries(Object.entries(RECIPES[id].cost).map(([k, c]) => [k, c * n])), q = this.make(id, n, depth + 1); return tag(q?.do === 'craft' && q.id === id ? q : this.inFull(q, cost))
  }
  /** What a thief learns per second from the nearest pocket or stall of a kind that still has something in it. */
  worth(d) { const n = this.nearest(d.id), k = GATHER[d.kind].hits; return n ? (d.xp * k) / (this.eta(n) + k * 4) : 0 }
  /** Is a good enough tool within your skills to make? */
  canTool(slot, tier) { const r = [tier, tier + 1].map((t) => RECIPES[slot + t]).find(Boolean); return !!r && this.lv(r.skill) >= r.level && this.reachZone >= r.age && (!r.at || this.stationsOf(r.at).length > 0) }
  /** Could you gather a recipe's raw materials with the tools and levels you have? */
  toolsFor(id) { return Object.keys(RECIPES[id].cost).every((k) => { if (RECIPES[k]) return true; return SOURCES[k].some((s) => s.mob ? MOBS[s.mob].zone <= this.reachZone : NODES[s.node].zone <= this.reachZone && !this.gatherBlock({ type: s.node })) }) }
  /** Seconds to reach a spot, using portals if that is quicker. */
  eta(o) { return this.route(o).secs }
  route(o) {
    const walk = W.walkDist(this.p, o), on = [1, 2, 3, 4, 5, 6, 7].filter((z) => this.f.hearths[z]); let best = { secs: walk / this.speed, via: 0 }
    if (on.length > 1 && walk > 45) { let a = null, ad = 1e9; for (const z of on) { const d = W.walkDist(this.p, W.towns[z].slots.portal); if (d < ad) { ad = d; a = z } } for (const z of on) if (z !== a) { const s = (ad + W.walkDist(W.towns[z].slots.portal, o)) / this.speed + 5; if (s < best.secs * 0.85) best = { secs: s, via: a, to: z } } }
    return best
  }

  // -- saving -------------------------------------------------------------------------------------------------------------------
  save() { let r = '', i = 0; const s = this.seen; while (i < s.length) { const v = s[i] >> 4; let n = 1; while (i + n < s.length && s[i + n] >> 4 === v && n < 4095) n++; r += v.toString(16) + n.toString(36) + ' '; i += n } return { v: 1, seed: (this.rnd() * 1e6) | 0, time: this.time, p: { ...this.p, moving: false }, f: this.f, track: this.track, pins: this.pins, seen: r } }
  /** Foraging once had sickles. A save that still holds some gets what a smith would have paid for them. */
  retire() {
    const p = this.p, f = this.f, old = (id) => /^sickle\d$/.test(id), pay = (id, n = 1) => (p.gold += Math.round(VAL[+id[6]] * 6.4) * n); if (p.gear.sickle) { pay(p.gear.sickle); delete p.gear.sickle }
    const clear = (l) => l.filter((s) => { if (!s || !old(s.id)) return true; pay(s.id, s.n); return false }); p.pack = clear(p.pack); if (f.grave) f.grave.items = clear(f.grave.items)
    for (const id in p.bank) if (old(id)) { if (p.bank[id] > 0) pay(id, p.bank[id]); delete p.bank[id] } for (const id in f.made) if (old(id)) delete f.made[id]
    this.pins = this.pins.filter((q) => !old(q.id)); if (old(this.track.id)) this.track = { kind: 'story' }
  }
  load(s) { this.time = s.time; Object.assign(this.p, structuredClone(s.p)); Object.assign(this.f, structuredClone(s.f)); delete this.f.orders; delete this.f.recall; this.track = structuredClone(s.track); this.pins = s.pins ?? [...Object.keys(this.f.tasks).filter((id) => this.f.tasks[id].s === 'on').map((id) => ({ kind: 'task', id })), ...(['skill', 'recipe'].includes(s.track.kind) ? [s.track] : [])].slice(-PINS); this.retire(); let i = 0; for (const w of s.seen.split(' ')) if (w) { const v = parseInt(w[0], 16) * 17, n = parseInt(w.slice(1), 36); this.seen.fill(v, i, i + n); i += n } }
}
