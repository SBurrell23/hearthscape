// A middling human: follows the guide arrow, reads menus, reacts late, misses some dodges.
import { MOBS, ITEMS, RECIPES, NODES, STYLES } from './data.js'
import { STORY, TASKS } from './quests.js'
import { inMark, wayOut } from './ground.js'
import * as W from './world.js'
const TASK = Object.fromEntries(TASKS.map((t) => [t.id, t]))
export class Bot {
  constructor(game, o = {}) { this.g = game; this.o = { dodge: 0.7, think: 1, ...o }; this.wait = 0; this.why = {}; this.last = game.f.step }
  pause(s) { this.wait = Math.max(this.wait, s * this.o.think * (0.7 + Math.random() * 0.6)) }
  step(dt) {
    const g = this.g, p = g.p, a = g.act; if (g.stunned) return
    if (g.lock) { const l = g.lock; l.aim ??= l.from + l.wide * (Math.random() * 1.3 - 0.15); if (l.n !== l.was) { l.was = l.n; l.aim = l.from + l.wide * (Math.random() * 1.3 - 0.15) } if (l.at >= l.aim) g.pick(); return }
    if (g.f.step !== this.last) { this.last = g.f.step; this.pause(9) }
    // dodge
    const m = g.marks.find((k) => inMark(k, p.x, p.z, 0.2)); if (m) { if (m.dodge === undefined) m.dodge = Math.random() < this.o.dodge ? 0.35 + Math.random() * 0.25 : 99; if (m.t > m.dodge && !this.fleeing) { this.fleeing = true; const b = wayOut(g.marks, p.x, p.z, W.isBlocked); if (b) g.moveTo(...b) } return } this.fleeing = false
    if (p.hp < g.maxHp * 0.55 && g.time > g.eatT && p.pack.some((s) => ITEMS[s.id].heal)) g.eat(); if (p.feed < 25 && g.time > g.eatT) { const f = p.pack.find((s) => ITEMS[s.id].feed); if (f) g.eat(f.id) }
    if (a?.kind === 'fight') { const s = g.bestStyle(a.o.type), want = this.goal?.do === 'fight' && this.goal.mob === a.o.type && STORY[g.f.step]?.goal.style; if (want ? p.style !== want : s && s !== p.style && a.o.boss !== 0 && Math.random() < dt * 0.6) g.setStyle(want || s) }
    if (this.wait > 0) { this.wait -= dt; return }
    if (a || g.path.length || (g.foe && g.mobById.get(g.foe)?.aggro && !g.mobById.get(g.foe).dead)) { if (this.goal?.do === 'gather' && a?.kind === 'gather' && this.done()) g.stop(); else return }
    this.pause(0.9); this.decide()
  }
  /** Stop gathering when the guide has moved on. */
  done() { if (((this.dn = (this.dn ?? 0) + 1) % 5)) return false; const n = this.next(); return n?.do !== 'gather' || n.type !== this.goal.type }
  /** What a sensible player does besides the arrow: food, better gear, tasks. */
  next() {
    const g = this.g, s = STORY[g.f.step]; if (!s) return null
    if (g.f.grave) return { do: 'grave', x: g.f.grave.x, z: g.f.grave.z, text: 'Recover materials' }
    let n = g.guide({ kind: 'story' }); if (!n) return null
    if (n.do === 'fight' && g.f.hearths[1]) {
      const M = MOBS[n.mob], t = Math.min(M.zone, g.reachZone)
      for (const k of [[STYLES[n.style].slot, t], ['body', t - (M.boss ? 0 : 1)], ['helm', t - (M.boss ? 0 : 1)]]) if (k[1] > 0 && g.tier(k[0]) < k[1] && !(M.zone === 1 && !M.boss)) { const id = k[0] + k[1]; if (g.lv(RECIPES[id].skill) >= RECIPES[id].level) { const q = g.make(id, 1, 0); if (q && !(q.do === 'fight' && MOBS[q.mob].level >= M.level + 3)) { if (q.do !== 'fight') return q; n = q } } }
      const food = foodIn(g), want = MOBS[n.mob].boss ? 9 : 3; if (food < want) { let fz = 1; while (fz < t && g.lv('cooking') >= RECIPES['grill' + (fz + 1)].level && g.lv('fishing') >= NODES['fish' + (fz + 1)].level && (g.tier('rod') >= NODES['fish' + (fz + 1)].tier || g.canTool('rod', NODES['fish' + (fz + 1)].tier))) fz++; const id = 'grill' + fz; if (g.p.bank[id]) return g.atTown ? { do: 'fetch', id, x: g.p.x, z: g.p.z } : { do: 'go', ...g.pt(near(g)), text: 'Fetch food' }; const q = g.make(id, 8, 0); if (q) return q }
    }
    return n
  }
  decide() {
    const g = this.g, n = this.next(); if (!n) return; this.goal = n; const p = g.p
    const key = (STORY[g.f.step]?.id ?? '') + ' | ' + (n.text ?? n.do).replace(/ \(.*/, ''); this.why[key] = (this.why[key] ?? 0) + 1
    if (g.slots - p.pack.length < 2) { if (g.atTown) { this.pause(3); g.storeAll(); if (g.slots - p.pack.length < 2) for (const s of [...p.pack]) if (!['food', 'ammunition'].includes(ITEMS[s.id].kind) || ITEMS[s.id].zone < g.reachZone - 1) g.store(s.id); if (g.slots - p.pack.length < 2) for (const s of [...p.pack].slice(8)) g.store(s.id); return } return this.walk(near(g)) }
    const z = g.atTown, pet = 'pet' + z, due = (id) => RECIPES[id]?.cost.gold ?? 0; if (z && !g.f.made[pet] && p.gold > ITEMS[pet].price + 1.15 * ((g.f.oaths[z] ? 0 : due('oath' + z)) + due('hearth' + (z + 1)))) { this.pause(6); g.buy('g' + z, pet); return }
    if (z && g.f.made[pet] && p.gear.pet !== pet && !(ITEMS[p.gear.pet]?.zone > z)) { const s = W.towns[z].slots.pets; if (!g.nearStation('pets')) return this.walk(s, 2.4); this.pause(4); g.callPet(pet); return }
    if (n.do === 'craft') { if (n.here || (n.build ? Math.hypot(n.x - p.x, n.z - p.z) < 3.5 : g.nearStation(RECIPES[n.id].at))) { this.pause(2.5); g.craft(n.id, n.times) || this.walk(near(g)); return } return this.walk(n, 2.4) }
    if (n.do === 'equip') { this.pause(2); g.wear(n.id); return }
    if (n.do === 'fetch') { this.pause(2); g.fetch(n.id, 12); return }
    if (this.beam(n)) return
    if (n.do === 'bank') { if (g.atTown) { this.pause(2); if (g.fetch(n.id, 8) === false) this.pause(1); return } return this.walk(near(g)) }
    if (n.do === 'go') return this.walk(n)
    if (n.do === 'fight') { const m = g.mobById.get(n.id); if (m.dead) return this.walk({ x: m.hx, z: m.hz }, 6); if (n.style !== p.style) g.setStyle(n.style); return g.use('fight', n.id) }
    if (n.do === 'talk' && g.f.met[n.id] && Math.hypot(n.x - p.x, n.z - p.z) <= 2.2) { const l = g.offers(+n.id[1]).filter((t) => t.npc === n.id); if (l.length) { this.pause(6); for (const t of l) g.accept(t.id); return } }
    if (n.do === 'talk') { if (Math.hypot(n.x - p.x, n.z - p.z) > 2.2 || !g.f.met[n.id]) { this.pause(6); return g.use('talk', n.id) } this.pause(5)
      for (const [id, q] of Object.entries(g.f.tasks)) if (q.s === 'on' && TASK[id].npc === n.id && TASK[id].goal.deliver) g.turnIn(id); g.use('talk', n.id); return }
    if (n.do === 'crown') { if (Math.hypot(n.x - p.x, n.z - p.z) > 4) return this.walk(n, 3); g.crown(); return }
    if (n.do === 'grave') return g.use('grave'); if (['gather', 'study', 'box', 'gate'].includes(n.do)) return g.use(n.do, n.id)
  }
  beam(n) {
    const g = this.g, r = g.route(n); if (!r.via) return false
    if (g.nearPortal) { this.pause(2.5); g.travel(r.to); return true } this.walk(W.towns[r.via].slots.portal, 0.8, true); return true
  }
  walk(o, reach = 1.5, raw = false) { const g = this.g; if (!raw && this.beam({ ...o, do: 'go' })) return; const q = W.findPath(g.p.x, g.p.z, o.x, o.z, reach); if (q?.length) { g.stop(); g.path = q } else if (!q) { this.stuckAt = (this.stuckAt ?? 0) + 1; g.moveTo(o.x + Math.random() * 6 - 3, o.z + Math.random() * 6 - 3) } }
}
const foodIn = (g) => g.p.pack.reduce((a, s) => a + (ITEMS[s.id].heal && ITEMS[s.id].kind === 'food' ? s.n : 0), 0)
const near = (g) => { const l = [1, 2, 3, 4, 5, 6, 7].filter((z) => z === 1 || g.f.zones[z]).map((z) => W.towns[z].slots.bank); l.sort((a, b) => g.eta(a) - g.eta(b)); return l[0] }
