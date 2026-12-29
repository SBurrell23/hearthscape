// The kingdom: always the same map. Heights, zones, water, ridges, roads, and where every tree, rock, burrow and ruin stands.
import { mulberry32, noise2, smooth } from './rng.js'
import { NODES } from './data.js'
export const SIZE = 512, WATER = -0.35, W = SIZE + 1
export const CENTRES = [null, [92, 408], [252, 424], [414, 412], [424, 252], [404, 96], [222, 88], [172, 246]]
/** Gates sit on the ridge between zone n and n+1. dir: which way you walk through. */
export const GATES = [null, { id: 'g1', n: 1, x: 172, z: 416, dir: 0 }, { id: 'g2', n: 2, x: 334, z: 418, dir: 0 }, { id: 'g3', n: 3, x: 419, z: 332, dir: 1 }, { id: 'g4', n: 4, x: 414, z: 174, dir: 1 }, { id: 'g5', n: 5, x: 313, z: 92, dir: 0 }, { id: 'g6', n: 6, x: 118, z: 150, dir: 1 }]
const H = new Float32Array(W * W), WET = new Float32Array(W * W), ROAD = new Float32Array(W * W).fill(99), CLEAR = new Float32Array(W * W).fill(99)
export const ZONE = new Uint8Array(W * W), RIDGE = new Float32Array(W * W)
/** 0 free, 1 blocked. */
export const BLOCK = new Uint8Array(SIZE * SIZE)
const at = (x, z) => Math.max(0, Math.min(SIZE, Math.round(z))) * W + Math.max(0, Math.min(SIZE, Math.round(x)))
const bil = (A, x, z) => { x = Math.max(0, Math.min(SIZE - 0.001, x)); z = Math.max(0, Math.min(SIZE - 0.001, z)); const i = x | 0, j = z | 0, f = x - i, g = z - j, k = j * W + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + W] * (1 - f) + A[k + W + 1] * f) * g }
export const height = (x, z) => bil(H, x, z), wetness = (x, z) => bil(WET, x, z), roadDist = (x, z) => bil(ROAD, x, z), ridge = (x, z) => bil(RIDGE, x, z)
export const zoneAt = (x, z) => ZONE[at(x, z)]
export const isBlocked = (x, z) => { const i = Math.floor(x), j = Math.floor(z); return i < 0 || j < 0 || i >= SIZE || j >= SIZE || BLOCK[j * SIZE + i] !== 0 }

const coast = (x, z) => Math.min(x, z, SIZE - x, SIZE - z) + (noise2(x * 0.035 + 9, z * 0.035) - 0.5) * 34 + (noise2(x * 0.12, z * 0.12 + 5) - 0.5) * 8
/** [zone, distance to the nearest border with another zone] */
function cell(x, z) {
  const wx = x + (noise2(x * 0.022 + 50, z * 0.022) - 0.5) * 46 + (noise2(x * 0.08, z * 0.08 + 70) - 0.5) * 10, wz = z + (noise2(x * 0.022, z * 0.022 + 90) - 0.5) * 46 + (noise2(x * 0.08 + 33, z * 0.08) - 0.5) * 10
  let a = 1e9, b = 1e9, n = 1
  for (let i = 1; i < 8; i++) { const d = Math.hypot(wx - CENTRES[i][0], wz - CENTRES[i][1]); if (d < a) { b = a; a = d; n = i } else if (d < b) b = d }
  return [n, (b - a) / 2]
}
/** How open a gate pass is here: 1 in the corridor, 0 away from it. */
const pass = (x, z) => { let k = 0; for (const g of GATES) if (g) { const al = g.dir ? z - g.z : x - g.x, ac = g.dir ? x - g.x : z - g.z; k = Math.max(k, smooth(7.5, 5, Math.abs(ac)) * smooth(30, 24, Math.abs(al))) } return k }
const AMP = [0, 1.3, 1.3, 0.5, 2.4, 1.5, 1.4, 1.3]

// -- sites: where each kind of thing is found -------------------------------------------------------------------------
/** The vale is laid out by hand so the first hour flows; other zones are laid out by a fixed seed. */
const VALE = { start: [56, 440], fib: [70, 454], wood: [46, 422], flint: [64, 418], pond: [80, 436], mobA: [90, 460], town: [110, 414], crop: [82, 406], herb: [74, 388], ore: [98, 380], gem: [80, 366], wood2: [134, 386], ess: [54, 396], crit: [44, 374], mobB: [62, 352], mobC: [142, 444], post: [138, 420], boss: [112, 350], lmA: [36, 402], lmB: [116, 454], lmC: [150, 398], box1: [106, 476], box2: [40, 352], box3: [146, 368], ore2: [126, 366] }
const PLAN = [['wood', 28, 40], ['fib', 28, 42], ['ore', 28, 44], ['pond', 28, 44], ['mobA', 30, 50], ['crop', 28, 50], ['herb', 28, 52], ['post', 30, 50], ['gem', 30, 56], ['ess', 30, 58], ['crit', 30, 62], ['mobC', 34, 64], ['mobB', 36, 74], ['wood2', 36, 80], ['ore2', 38, 80], ['boss', 48, 100], ['lmA', 30, 60], ['lmB', 36, 80], ['lmC', 44, 100], ['box1', 32, 100], ['box2', 40, 110], ['box3', 50, 120]]
export const SITES = [null]
export const LANDMARKS = [null, ['l1_toll', 'l1_mill', 'l1_stones', 'l1_oak'], ['l2_web', 'l2_moonwell', 'l2_queen', 'l2_arch'], ['l3_temple', 'l3_idol', 'l3_barge', 'l3_skull'], ['l4_forge', 'l4_crane', 'l4_king', 'l4_cart'], ['l5_tomb', 'l5_sphinx', 'l5_obelisk', 'l5_bones'], ['l6_lair', 'l6_ship', 'l6_runes', 'l6_tree'], ['l7_throne', 'l7_gate', 'l7_isaude', 'l7_tower']]
/** name and what you find when you look closely */
export const LM = {
  l1_toll: ["The Bailiff's camp", 'A wagon of taxes. Turnips, mostly. One hat, bitten.'], l1_mill: ['The old mill', 'The sails still turn. There has been no flour for years; it seems to do it out of habit.'], l1_stones: ['The Seven Sisters', 'Seven stones for seven hearths. Six are cold to the touch. One is only cool.'], l1_oak: ['The Moot Oak', 'Names are cut in the bark, oldest at the top. Someone has started on yours.'],
  l2_web: ["The Weaver's tree", 'Hundreds of bundles hang from the boughs. Some are only owls. Only.'], l2_moonwell: ['The moonwell', 'It holds a moon that is not the one above you. It looks well.'], l2_queen: ['The quiet queen', 'Her stone finger is at her lips. The moss has grown everywhere except there.'], l2_arch: ['The living arch', 'Two birches that leaned together one winter and never saw a reason to stop.'],
  l3_temple: ['The sunken temple', 'The steps go down past the water. There are more heads carved on each one.'], l3_idol: ['The Great Croak', 'A toad the size of a barn. There is a fresh offering: one boot.'], l3_barge: ['The tax barge', 'It sank under its own takings. Goblins insist this is the funniest thing that ever happened.'], l3_skull: ['Old Bonehead', "A giant's skull with a curtain across one eye. A sign says TO LET."],
  l4_forge: ['The locked forge', 'You can feel heat through the doors, and slow footsteps.'], l4_crane: ['The high crane', 'It has held the same stone in the air for nine years. Nobody wants to be underneath to find out.'], l4_king: ['The first king under stone', 'Only his head was ever finished. It is a very good head.'], l4_cart: ['The runaway line', 'Rails, going confidently off a cliff.'],
  l5_tomb: ['The tomb of Sekhar', 'The door is sealed from the outside, and then again, by someone else, from the inside.'], l5_sphinx: ['The bored sphinx', '"What walks on four legs, then two, then... oh, go on, you have heard it."'], l5_obelisk: ['The noon obelisk', 'Its shadow is an hour wrong. The hobgoblins say the sun is.'], l5_bones: ['The dune serpent', 'A mile of ribs. Children count them for luck and never get the same number.'],
  l6_lair: ["Vyrmgard's lair", 'Gold, bones, and a nest lined with snow. The nest is empty.'], l6_ship: ['The ship in the ice', 'The crew are still at the oars. One of them has thawed as far as a wink.'], l6_runes: ['The oath stones', 'The pact with the dragon, in two hands. The second one is claw marks.'], l6_tree: ['The winter tree', 'Every leaf is ice. When the wind blows it plays something you nearly know.'],
  l7_throne: ['The hollow throne', 'It was built for two. One seat has not been dusted, and the other has not been touched.'], l7_gate: ['The broken gate', 'The city fell inwards. Nobody besieged it.'], l7_isaude: ['Queen Isaude', 'Fresh flowers, white. The guards say no one is allowed here, and look at their boots.'], l7_tower: ['The fallen tower', 'A clock lies in the rubble. It stopped the night the fires went out.'],
}
export const LM_NAME = Object.fromEntries(Object.entries(LM).map(([k, v]) => [k, v[0]]))
const LM_R = { l1_toll: 2, l1_mill: 2, l1_stones: 0.8, l1_oak: 1.6, l2_web: 1.9, l2_moonwell: 1.7, l2_queen: 1.1, l2_arch: 0, l3_temple: 3.2, l3_idol: 1.8, l3_barge: 2.2, l3_skull: 2.1, l4_forge: 3, l4_crane: 1.4, l4_king: 2, l4_cart: 1.5, l5_tomb: 3.6, l5_sphinx: 2.2, l5_obelisk: 1, l5_bones: 1.2, l6_lair: 3, l6_ship: 2.4, l6_runes: 0.9, l6_tree: 1.3, l7_throne: 3.2, l7_gate: 0, l7_isaude: 1.2, l7_tower: 2.2 }

export const nodes = [], mobSpawns = [], npcs = [], landmarks = [], boxes = [], towns = [null], walkers = [], decor = new Map(), roads = []
export const START = { x: 57.5, z: 442.5 }, CAMP0 = { x: 56.5, z: 440.5, slots: { range: { x: 56.5, z: 440.5 } } }
export const TOWN_R = 19
const roomy = (x, z, zn, m = 12) => { const [n, d] = cell(x, z); return n === zn && d > m && coast(x, z) > 34 }

const WIDE = [0, 1, 1.2, 1.2, 1.25, 1.25, 1.75, 1.6]
function layout() {
  // slide each gate along its road until it sits exactly on the border
  for (const g of GATES) if (g) { let bd = 1e9, bo = 0; for (let o = -34; o <= 34; o++) { const [n, d] = cell(g.dir ? g.x : g.x + o, g.dir ? g.z + o : g.z), [m] = cell(g.dir ? g.x : g.x + o + 2, g.dir ? g.z + o + 2 : g.z), [l] = cell(g.dir ? g.x : g.x + o - 2, g.dir ? g.z + o - 2 : g.z); if (new Set([n, m, l]).size === 2 && [g.n, g.n + 1].every((q) => [n, m, l].includes(q)) && d + Math.abs(o) * 0.02 < bd) { bd = d + Math.abs(o) * 0.02; bo = o } } if (g.dir) g.z += bo; else g.x += bo }
  const r = mulberry32(20260)
  SITES[1] = Object.fromEntries(Object.entries(VALE).map(([k, [x, z]]) => [k, { x, z }]))
  for (let zn = 2; zn < 8; zn++) {
    const g = GATES[zn - 1], c = CENTRES[zn], S = (SITES[zn] = {}); let best = null, bs = -1e9
    // the town wants room all round and a short walk from the gate you came in by
    for (let z = c[1] - 50; z <= c[1] + 50; z += 3) for (let x = c[0] - 50; x <= c[0] + 50; x += 3) { if (!roomy(x, z, zn, 23) || coast(x, z) < 48) continue; const s = -Math.abs(Math.hypot(x - g.x, z - g.z) - 44); if (s > bs) { bs = s; best = { x, z } } }
    if (!best) throw new Error('no room for the town of zone ' + zn); S.town = best
    const used = [g, ...(GATES[zn] ? [GATES[zn]] : [])]
    for (const [k, lo, hi] of PLAN) {
      let gap = k.startsWith('box') ? 14 : 22, best = null
      for (let t = 0; t < 1500 && !best; t++) {
        if (t % 120 === 119) gap = Math.max(12, gap - 1.6)
        const an = r() * 6.283, d = lo + r() * ((hi - lo) * WIDE[zn] + t * 0.05), x = Math.round(S.town.x + Math.cos(an) * d), z = Math.round(S.town.z + Math.sin(an) * d)
        if (roomy(x, z, zn) && Math.hypot(x - S.town.x, z - S.town.z) > 27 && used.every((u) => Math.hypot(u.x - x, u.z - z) > gap)) best = { x, z }
      }
      if (!best) throw new Error(`no room for ${k} in zone ${zn}`)
      S[k] = best; used.push(best)
    }
  }
}
function stamp(A, x, z, R, off = 0) { for (let j = Math.max(0, Math.floor(z - R)); j <= Math.min(SIZE, z + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(SIZE, x + R); i++) { const d = Math.hypot(i - x, j - z) + off, k = j * W + i; if (d < A[k]) A[k] = d } }
/** Roads join every site in a zone along the shortest tree, with a natural wobble. */
function pave() {
  const r = mulberry32(77)
  for (let zn = 1; zn < 8; zn++) {
    const S = SITES[zn], pts = Object.entries(S).filter(([k]) => !k.startsWith('box')).map(([, p]) => p)
    if (GATES[zn]) pts.push({ x: GATES[zn].x, z: GATES[zn].z }); if (GATES[zn - 1]) pts.push({ x: GATES[zn - 1].x, z: GATES[zn - 1].z })
    const inn = [S.town], out = pts.filter((p) => p !== S.town)
    while (out.length) {
      let bd = 1e9, bi = 0, bf = null
      out.forEach((p, i) => inn.forEach((q) => { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; bi = i; bf = q } }))
      const p = out.splice(bi, 1)[0]; inn.push(p); lane(bf, p, r)
    }
  }
}
function lane(a, b, r) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L * 2), w = Math.min(5, L * 0.12) * (r() < 0.5 ? -1 : 1), nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L, line = []
  const isG = (p) => GATES.some((g) => g && g.x === p.x && g.z === p.z), str = isG(a) || isG(b) ? 0.25 : 1
  for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * Math.PI) * w * str + Math.sin(t * 9 + a.x) * 0.6 * Math.sin(t * Math.PI); const x = a.x + (b.x - a.x) * t + nx * o, z = a.z + (b.z - a.z) * t + nz * o; stamp(ROAD, x, z, 7); if (i % 4 === 0) line.push([x, z]) }
  roads.push(line)
}
const POOL = [0, 0.86, 0.86, 0.7, 0.88, 0.74, 0.82, 0.86]
function carve() {
  for (const S of SITES) if (S) for (const [k, p] of Object.entries(S)) if (k !== 'pond') stamp(CLEAR, p.x, p.z, 16)
  for (const g of GATES) if (g) stamp(CLEAR, g.x, g.z, 14)
  // dry, level ground under the towns, with a square in the middle
  for (let n = 1; n < 8; n++) { const t = SITES[n].town; for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) { const k = (t.z + j) * W + t.x + i, d = Math.max(0, Math.hypot(i, j) - TOWN_R); if (d < CLEAR[k]) CLEAR[k] = d; const q = Math.max(0, Math.hypot(i, j) - 3.6); if (q < Math.min(4, ROAD[k])) ROAD[k] = q } }
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, [zn, bd] = cell(i, j), c = coast(i, j), p = pass(i, j); ZONE[k] = zn
    let h = 0.35 + noise2(i * 0.045 + zn * 7, j * 0.045) * AMP[zn] + noise2(i * 0.15, j * 0.15) * 0.35
    if (zn === 4) h = h * 0.4 + Math.round(h * 1.6) * 0.42 // terraces
    let rg = Math.max(smooth(6.5, 3, bd), 0) * (1 - p) * smooth(9, 13, c)
    const near = Math.min(ROAD[k] * 1.6, CLEAR[k]); rg *= smooth(2, 6, ROAD[k])
    for (const g of GATES) if (g) { const al = Math.abs(g.dir ? j - g.z : i - g.x), ac = Math.abs(g.dir ? i - g.x : j - g.z); rg = Math.max(rg, smooth(4.5, 2.5, al) * smooth(5, 6.5, ac) * smooth(24, 19, ac)) }
    // pools: the fishing pond of the zone, and stray ones kept well off roads and sites
    const pd = SITES[zn].pond, d = Math.hypot(i - pd.x, j - pd.z) + (noise2(i * 0.3, j * 0.3) - 0.5) * 3
    let wet = smooth(7.2, 5, d)
    wet = Math.max(wet, smooth(POOL[zn], POOL[zn] + 0.07, noise2(i * 0.07 + zn * 31, j * 0.07 + 11)) * smooth(8, 13, near) * smooth(8, 13, bd))
    wet *= Math.max(smooth(1.6, 3.4, ROAD[k]), d < 6 ? 1 : 0)
    if (p > 0.5) wet = 0
    const sea = smooth(24, 15, c), flat = smooth(27, 18, Math.hypot(i - SITES[zn].town.x, j - SITES[zn].town.z)); h = h * (1 - flat) + (0.75 + noise2(i * 0.09, j * 0.09) * 0.25) * flat; wet *= 1 - flat; h = h * (1 - wet) - 1.5 * wet; h = h * (1 - sea) - 2.6 * sea
    h += rg * (4.2 + noise2(i * 0.11, j * 0.11) * 4.5)
    H[k] = h; WET[k] = Math.max(wet, sea); RIDGE[k] = rg
  }
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) { const h = height(i + 0.5, j + 0.5); if (h < WATER + 0.12 || ridge(i + 0.5, j + 0.5) > 0.35) BLOCK[j * SIZE + i] = 1 }
}
const blockDisc = (x, z, r) => { for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) <= r && i >= 0 && j >= 0 && i < SIZE && j < SIZE) BLOCK[j * SIZE + i] = 1 }
/** Widest footprint of each kind of building, and its height in each land. */
const BULK = { hall: [5.6, 4, [0, 4.6, 5.1, 4.4, 3.4, 3.9, 4.4, 4.3]], smithy: [4.6, 3.8, [0, 3.3, 3.8, 3.4, 3.3, 3.2, 4.1, 3.3]], inn: [5.4, 4.4, [0, 4.4, 5.7, 5.1, 4.4, 4.6, 5.1, 4.3]], lodge: [5, 3.8, [0, 3.3, 4.9, 4, 3, 3.5, 4.1, 2.8]], tower: [2.8, 2.8, [0, 5.1, 6.4, 5.6, 4.4, 5.1, 5.3, 4.6]], shop: [4.2, 2.4, [0, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4]], home: [4.1, 3.7, [0, 3.3, 4.5, 3.9, 3, 3.4, 4, 2.8]], camp: [3.6, 3, [0, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6]] }
export const bulks = []
const bulk = (kind, zone, x, z, rot) => ({ x, z, fx: Math.sin(rot), fz: Math.cos(rot), w: BULK[kind][0] / 2, d: BULK[kind][1] / 2, h: BULK[kind][2][zone] * 0.92 })
/** The camera always looks from the south-east, so whatever stands behind a building from there cannot be seen. */
const PITCH = Math.tan(0.64), covers = (b, x, z, y = 0.45) => { const X = x - b.x, Z = z - b.z; if (Math.hypot(X, Z) > 11) return false; for (let t = 0; y + t * PITCH < b.h; t += 0.25) { const px = X + t * 0.7071, pz = Z + t * 0.7071; if (Math.abs(px * b.fx + pz * b.fz) < b.d && Math.abs(px * b.fz - pz * b.fx) < b.w) return true } return false }
export const hidden = (x, z) => bulks.some((b) => covers(b, x, z))
const TOWNSCAPE = ['hall', 'smithy', 'inn', 'lodge', 'tower', 'shop', 'home', 'home']
/** Stand buildings round the square wherever the roads leave room, doors facing in, each with its keeper and its work outside. */
function settle(zn, used, key) { for (let s = 0; s < 200; s++) { const n = npcs.length, l = landmarks.length, b = bulks.length; try { return lay(zn, mulberry32(zn * 1000 + s), used, key) } catch (e) { if (s === 199) throw e; npcs.length = n; landmarks.length = l; bulks.length = b } } }
function lay(zn, r, used, key) {
  const c = SITES[zn].town, cx = c.x + 0.5, cz = c.z + 0.5, placed = [], slots = { hearth: { x: cx, z: cz } }, seen = [slots.hearth]
  const T = (towns[zn] = { zone: zn, x: cx, z: cz, slots, houses: placed })
  const free = (x, z, R) => { for (let j = -R; j <= R; j += 0.8) for (let i = -R; i <= R; i += 0.8) if (Math.hypot(i, j) <= R && (roadDist(x + i, z + j) < 0.9 || height(x + i, z + j) < WATER + 0.3 || ridge(x + i, z + j) > 0.1)) return false; return true }
  /** Who stands where outside each building: [what, sideways, forwards]. */
  const STAND = { hall: [['n', 0, 3.5]], smithy: [['forge', -1.6, 3.4], ['s', 1.4, 3.4]], inn: [['range', -1.6, 3.4], ['i', 1.4, 3.4]], lodge: [['bench', -1.6, 3.4], ['r', 1.4, 3.4]], tower: [['altar', -2.4, 2.9], ['still', 2.4, 2.9], ['a', 0, 3.9]], shop: [['g', 0, 3.1]], home: [] }
  for (const [n, b] of TOWNSCAPE.entries()) {
    const R = 2.7, front = b === 'home' ? 1 : 3.4; let got = null
    for (let t = 0; t < 4000 && !got; t++) {
      const a = r() * 6.283, d = (b === 'home' ? 12.5 : 9.3) + r() * (2 + t * 0.0016), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d
      if (placed.some((p) => Math.hypot(p.x - x, p.z - z) < 7.1 - t * 0.0003 || Math.hypot(p.x + p.fx * p.front - x, p.z + p.fz * p.front - z) < 4.2)) continue
      if (!free(x, z, R)) continue
      // the door faces the square, or as near to it as leaves everyone in plain view
      for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
        const rot = Math.atan2(-Math.cos(a), -Math.sin(a)) + o, fx = Math.sin(rot), fz = Math.cos(rot), B = bulk(b, zn, x, z, rot), at = STAND[b].map(([id, side, out]) => ({ id, x: x + fx * out - fz * side, z: z + fz * out + fx * side }))
        if (b !== 'home' && placed.some((p) => Math.hypot(p.x - x - fx * front, p.z - z - fz * front) < 4.2)) continue
        if (at.some((p) => covers(B, p.x, p.z) || hidden(p.x, p.z) || height(p.x, p.z) < WATER + 0.3 || Math.hypot(p.x - cx, p.z - cz) < 3.4 || seen.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 2)) || seen.some((p) => covers(B, p.x, p.z))) continue
        got = { model: b === 'home' ? `home${zn}${'ab'[n % 2]}` : b + zn, x, z, fx, fz, front, rot, B, at }; break
      }
    }
    if (!got) throw new Error(`no room for the ${b} in zone ${zn}`); placed.push(got); bulks.push(got.B)
    landmarks.push({ id: `${got.model}_${n}`, model: got.model, x: got.x, z: got.z, rot: got.rot, hut: true, big: true })
    for (const p of got.at) { seen.push(p); if (p.id.length === 1) npcs.push({ id: p.id + zn, zone: zn, x: p.x, z: p.z, dir: got.rot }); else slots[p.id] = { x: p.x, z: p.z, rot: got.rot } }
  }
  // the square itself: portal, bank and a resident, kept off the roads and in plain view
  const busy = [...Object.values(slots), ...npcs.filter((n) => n.zone === zn)]
  const inWay = (x, z) => Object.values(SITES[zn]).some((s) => { const L = Math.hypot(s.x - cx, s.z - cz); return L < 60 && Math.abs((x - cx) * (s.z - cz) - (z - cz) * (s.x - cx)) / L < 1 && (x - cx) * (s.x - cx) + (z - cz) * (s.z - cz) > 0 && roadDist(cx + ((s.x - cx) / L) * 9, cz + ((s.z - cz) / L) * 9) < 1 })
  for (const [id, lo, hi, gap] of [['portal', 5, 6.5, 3.4], ['bank', 3.8, 6, 2.8], ['q', 4.5, 8, 2.4]]) {
    let got = null; for (let t = 0; t < 3000 && !got; t++) { const a = r() * 6.283, d = lo + r() * (hi - lo + t * 0.002), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!hidden(x, z) && busy.every((b) => Math.hypot(b.x - x, b.z - z) > gap) && placed.every((p) => Math.hypot(p.x - x, p.z - z) > 4.2) && !(t < 2000 && inWay(x, z))) got = { x, z } }
    if (!got) throw new Error(`no room for the ${id} in zone ${zn}`); busy.push(got); if (id === 'q') npcs.push({ id: 'q' + zn, zone: zn, ...got, dir: Math.atan2(cx - got.x, cz - got.z) }); else slots[id] = got
  }
  // the pet house takes whatever room is left; it rolls its own dice, so nothing else in town moves for it
  const own = mulberry32(zn * 77 + 5); for (let t = 0; !slots.pets; t++) { if (t > 9000) throw new Error('no room for the pet house in zone ' + zn); const a = own() * 6.283, d = 5 + own() * (4 + t * 0.0008), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, gap = 3 - t * 0.00014; if (!hidden(x, z) && height(x, z) > WATER + 0.3 && busy.every((b) => Math.hypot(b.x - x, b.z - z) > gap) && placed.every((p) => Math.hypot(p.x - x, p.z - z) > 4.2) && !(t < 6000 && inWay(x, z))) busy.push((slots.pets = { x, z })) }
  for (const p of placed) blockDisc(p.x, p.z, 2.5)
  // everything you use turns towards the square, but never so far that you see it edge on or from behind
  const CAM = Math.PI / 4, face = (p, to = Math.atan2(cx - p.x, cz - p.z), most = 0.6) => { const a = to - CAM; return CAM + Math.max(-most, Math.min(most, Math.atan2(Math.sin(a), Math.cos(a)))) }
  for (const [k, p] of Object.entries(slots)) { p.rot = k === 'hearth' ? 0 : p.rot === undefined || k === 'portal' ? (p.rot ?? face(p)) : face(p, p.rot, 0.75); if (k !== 'portal') blockDisc(p.x, p.z, k === 'hearth' ? 1.45 : 0.75) }
  for (const p of placed) { const L = Math.hypot(p.x - cx, p.z - cz); for (let d = 3; d < L - 2.6; d += 0.4) stamp(ROAD, p.x + (cx - p.x) * (1 - d / L), p.z + (cz - p.z) * (1 - d / L), 1.6, 0.5) }
  for (let j = -TOWN_R; j <= TOWN_R; j++) for (let i = -TOWN_R; i <= TOWN_R; i++) if (Math.hypot(i, j) < TOWN_R - 2.5) used.add(key(c.x + i, c.z + j))
  for (let i = 0, t = 0; i < 3 && t < 900; t++) { const a = r() * 6.283, d = 3 + r() * 9, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!isBlocked(x, z) && !hidden(x, z) && busy.every((b) => Math.hypot(b.x - x, b.z - z) > 1.6)) { walkers.push({ id: `w${zn}_${i}`, zone: zn, model: `v${zn}_${'abcd'[i % 4]}`, x, z }); i++ } }
  // fences, barrels, lamps and carts in the gaps
  for (let i = 0, t = 0; i < 10 && t < 3000; t++) { const a = r() * 6.283, d = 5 + r() * 11.5, x = Math.floor(cx + Math.cos(a) * d) + 0.5, z = Math.floor(cz + Math.sin(a) * d) + 0.5; if (isBlocked(x, z) || roadDist(x, z) < 1.7 || busy.some((b) => Math.hypot(b.x - x, b.z - z) < 1.9) || placed.some((p) => Math.hypot(p.x - x, p.z - z) < 3.3) || (props.some((p) => Math.hypot(p.x - x, p.z - z) < 2.2))) continue; const p = { m: `u${zn}_${1 + (i % 6)}`, x, z }; props.push(p); put(p.m, x, z, 1, Math.atan2(cx - x, cz - z)); BLOCK[key(x, z)] = 1; i++ }
}
const props = [], put = (m, x, z, s, rot) => { if (!decor.has(m)) decor.set(m, []); decor.get(m).push({ x, z, s, rot }) }
function populate() {
  const r = mulberry32(4242), used = new Set(), key = (x, z) => (z | 0) * SIZE + (x | 0), hold = (x, z, R, p = 1) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (p === 1 || r() < p) used.add(key(x + i, z + j)) }
  const COUNT = { wood: 9, ore: 7, gem: 6, flint: 8, fib: 9, crop: 8, herb: 8, crit: 5, ess: 5, fish: 5, folk: 5, stall: 3 }, SOLID = { wood: 1, ore: 1, gem: 1, ess: 1, flint: 1, stall: 1 }
  for (let zn = 1; zn < 8; zn++) settle(zn, used, key)
  // the campsite where it begins
  blockDisc(CAMP0.x, CAMP0.z, 0.7); hold(CAMP0.x, CAMP0.z, 5)
  for (const [m, x, z, rot, R] of [['camp_tent', -3.5, -2.5, 0.9, 1.4], ['camp_log', 2.4, -1, -1.2, 0.6], ['camp_pack', -2.6, 1.6, 0.5, 0.5], ['camp_cart', 4.5, -5, 0.5, 1.3]]) { landmarks.push({ id: m, model: m, x: CAMP0.x + x, z: CAMP0.z + z, rot, hut: true }); blockDisc(CAMP0.x + x, CAMP0.z + z, R); hold(CAMP0.x + x, CAMP0.z + z, 2) }
  // landmarks: the first of each zone marks the boss ground
  for (let zn = 1; zn < 8; zn++) LANDMARKS[zn].forEach((m, i) => {
    const p = SITES[zn][['boss', 'lmA', 'lmB', 'lmC'][i]], big = i === 0, x = p.x + 0.5, z = p.z + 0.5 - (big ? 9 : 0)
    landmarks.push({ id: m, model: m, x, z, rot: LM_R[m] ? r() * 0.6 - 0.3 : 0, zone: zn, study: true })
    if (LM_R[m]) blockDisc(x, z, LM_R[m]); else for (const s of [-2, 2]) blockDisc(x + s, z, 0.7)
    for (let j = -7; j < 8; j++) for (let k = -7; k < 8; k++) used.add(key(p.x + k, p.z + j - (big ? 4 : 0)))
  })
  for (let zn = 1; zn < 8; zn++) for (const k of ['box1', 'box2', 'box3']) { const p = SITES[zn][k]; boxes.push({ id: `${k}_${zn}`, zone: zn, x: p.x + 0.5, z: p.z + 0.5, rot: r() * 6 }); blockDisc(p.x + 0.5, p.z + 0.5, 0.5); hold(p.x, p.z, 2) }
  const fill = (kind, zn, k, p, n, spread = 6) => {
    for (let i = 0, t = 0; i < n && t < 1200; t++) {
      const a = r() * 6.283, R = 1.5 + r() * (spread + t * 0.006), x = Math.floor(p.x + Math.cos(a) * R) + 0.5, z = Math.floor(p.z + Math.sin(a) * R) + 0.5
      if (kind === 'fish') { if (height(x, z) > WATER - 0.1 || height(x, z) < -1.35 || Math.hypot(x - p.x, z - p.z) > 9) continue; if (nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 2.5)) continue; let shore = false; for (const [dx, dz] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) shore ||= !isBlocked(x + dx, z + dz); if (!shore) continue } else {
        if (isBlocked(x, z) || used.has(key(x, z)) || ((kind === 'folk' || kind === 'stall') && hidden(x, z)) || roadDist(x, z) < (kind === 'folk' ? 0.8 : 1.3) || nodes.some((n) => Math.hypot(n.x - x, n.z - z) < (kind === 'folk' || kind === 'stall' ? 2.6 : 1.9))) continue
      }
      const type = kind === 'flint' ? kind : kind + zn; nodes.push({ id: `${type}_${k}_${i}`, type, x, z, rot: r() * 6.28, scale: kind === 'folk' || kind === 'stall' ? 1 : 0.92 + r() * 0.2 }); used.add(key(x, z)); if (SOLID[kind]) BLOCK[key(x, z)] = 1; i++
    }
  }
  for (let zn = 1; zn < 8; zn++) for (const [k, p] of Object.entries(SITES[zn])) {
    const kind = k === 'pond' ? 'fish' : k.replace('2', '')
    if (kind.startsWith('mob')) { const id = 'm' + zn + kind[3].toLowerCase(), n = kind === 'mobA' ? 6 : 5; if (kind === 'mobC') camp('crown' + (1 + (zn % 3)), p.x + 0.5, p.z - 3.5); for (let i = 0, t = 0; i < n && t < 300; t++) { const x = p.x + (r() - 0.5) * 13, z = p.z + (r() - 0.5) * 13; if (!isBlocked(x, z) && !isBlocked(x + 1, z) && !isBlocked(x - 1, z) && !isBlocked(x, z + 1) && !isBlocked(x, z - 1)) { mobSpawns.push({ id: `${id}_${k}_${i}`, type: id, x, z }); i++ } } hold(p.x, p.z, 4, 0.6); continue }
    if (k === 'boss') { mobSpawns.push({ id: 'b' + zn, type: 'b' + zn, x: p.x + 0.5, z: p.z + 0.5 }); for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) if (Math.hypot(i, j) < 9) used.add(key(p.x + i, p.z + j)); continue }
    if (k === 'post') { camp('post' + zn, p.x + 0.5, p.z - 3.5); fill('stall', zn, k, p, 3, 4); fill('folk', zn, k, p, 5, 5); continue }
    if (COUNT[kind]) fill(kind, zn, k, p, COUNT[kind])
  }
  function camp(m, x, z) { landmarks.push({ id: `${m}_${x}`, model: m, x, z, rot: 0, hut: true }); bulks.push(bulk('camp', 1, x, z, 0)); blockDisc(x, z, 1.7); hold(x, z, 2) }
  scatter(r, used, key)
}
/** Shift a shoal off the bank into open water that you can see and still cast to. Its fish and rings need about 1.3 m around them. */
function moor(n, stand) {
  const room = (x, z) => { let c = 1.4; for (let a = 0; a < 6.28; a += 0.3927) for (let q = 0; q < c; q += 0.1) if (height(x + Math.cos(a) * q, z + Math.sin(a) * q) > WATER - 0.04) c = q; return c }
  // the camera looks down from the south-east corner: is the near bank in the way?
  const seen = (x, z) => { for (let t = 0.2; t < 6; t += 0.2) if (height(x + 0.707 * t, z + 0.707 * t) > WATER + 0.745 * t) return 0; return 1 }
  const X = n.x, Z = n.z; let best = -1; for (let i = -10; i <= 10; i += 2) for (let j = -10; j <= 10; j += 2) {
    const x = X + i * 0.25, z = Z + j * 0.25; if (nodes.some((o) => o !== n && Math.hypot(o.x - x, o.z - z) < 2.2) || !stand(x, z, 2.5)) continue
    let v = seen(x, z) * 2; for (let a = 0; a < 6.28; a += 0.7854) v += seen(x + Math.cos(a) * 0.9, z + Math.sin(a) * 0.9) * 0.25; const c = room(x, z), w = c * 3 + v - Math.hypot(i, j) * 0.05; if (w > best) { best = w; n.x = x; n.z = z; n.room = c }
  }
  let far = -1; for (let a = 0; a < 3.14; a += 0.2618) { const c = Math.min(room(n.x + Math.cos(a) * 0.8, n.z - Math.sin(a) * 0.8), room(n.x - Math.cos(a) * 0.8, n.z + Math.sin(a) * 0.8)); if (c > far) { far = c; n.way = a } }
}
function scatter(r, used, key) {
  const put = (m, x, z, s, rot = r() * 6.283) => { if (!decor.has(m)) decor.set(m, []); decor.get(m).push({ x, z, s, rot }) }, curios = []
  const DENSE = [0, 1, 0.95, 0.9, 0.62, 0.6, 0.6, 0.95]
  for (let j = 1; j < SIZE - 1; j++) for (let i = 1; i < SIZE - 1; i++) {
    const k = key(i, j); const x = i + 0.15 + r() * 0.7, z = j + 0.15 + r() * 0.7, h = height(x, z), zn = zoneAt(x, z)
    if (used.has(k)) { if (!BLOCK[k] && h > WATER + 0.15 && r() < 0.1 && roadDist(x, z) > 1.4) put(`p${zn}_4`, x, z, 0.6 + r() * 0.5); continue }
    if (h < WATER + 0.05) { if (zn === 3 && h > -1 && r() < 0.13) put(r() < 0.5 ? 'p3_1' : 'p3_5', x, z, 0.9 + r() * 0.5); continue }
    const rg = ridge(x, z), rd = roadDist(x, z), clump = noise2(i * 0.09 + 200, j * 0.09), D = DENSE[zn]
    if (rg > 0.3) { if (r() < 0.14) put(`r${zn}_${r() < 0.5 ? 3 : 4}`, x, z, 0.8 + r() * 0.9); else if (r() < 0.16 * D) put(`t${zn}_${'abcde'[(r() * 5) | 0]}`, x, z, 0.75 + r() * 0.4); continue }
    if (rd < 1.5) continue
    if (rd > 2 && rd < 3.6 && r() < 0.02 && curios.every((c) => Math.hypot(c[0] - i, c[1] - j) > 15)) { curios.push([i, j]); put(`c${zn}_${1 + (curios.length % 5)}`, i + 0.5, j + 0.5, 1, r() * 1.2 - 0.6); BLOCK[k] = 1; continue }
    const q = r(), tree = (0.016 + smooth(0.42, 0.75, clump) * 0.085) * D * smooth(1.8, 4, rd)
    if (q < tree) { const v = noise2(i * 0.05, j * 0.05 + 300), pick = (v * 5 + r() * 2.2) % 5 | 0; put(`t${zn}_${'abcde'[pick]}`, i + 0.5, j + 0.5, 0.85 + r() * 0.4); BLOCK[k] = 1 }
    else if (q < tree + 0.008) { put(`r${zn}_${r() < 0.75 ? 1 + (r() * 2 | 0) : 3 + (r() * 2 | 0)}`, i + 0.5, j + 0.5, 0.7 + r() * 0.5); BLOCK[k] = 1 }
    else if (q < tree + 0.008 + 0.36 * D) { const c = r(); put(`p${zn}_${c < 0.5 ? 4 : c < 0.6 ? 6 : c < 0.68 ? 8 : 1 + ((noise2(i * 0.12, j * 0.12 + 50) * 8 + r() * 3) % 8 | 0)}`, x, z, 0.7 + r() * 0.6) }
  }
}
/** Close or open a gate pass. */
export function setGate(n, open) { const g = GATES[n]; for (let a = -1; a <= 1; a++) for (let c = -7; c <= 7; c++) { const i = Math.floor(g.x + (g.dir ? c : a)), j = Math.floor(g.z + (g.dir ? a : c)), k = j * SIZE + i; if (!open) { if (!BLOCK[k]) BLOCK[k] = 2 } else if (BLOCK[k] === 2) BLOCK[k] = 0 } }

// -- pathfinding: A* over tiles, eight ways, never cutting corners ---------------------------------------------------------
const gS = new Float32Array(SIZE * SIZE), from = new Int32Array(SIZE * SIZE), mark = new Uint32Array(SIZE * SIZE), shut = new Uint32Array(SIZE * SIZE); let run = 0
/** Path from (x,z) to within `reach` of (tx,tz). Returns [[x,z]...] or null. */
export function findPath(x, z, tx, tz, reach = 0, limit = 262144) {
  const sx = Math.floor(x), sz = Math.floor(z), s = sz * SIZE + sx, heap = [], hv = []; run++
  const push = (n, f) => { let i = heap.length; heap.push(n); hv.push(f); while (i) { const p = (i - 1) >> 1; if (hv[p] <= f) break; heap[i] = heap[p]; hv[i] = hv[p]; i = p } heap[i] = n; hv[i] = f }
  const pop = () => { const n = heap[0], l = heap.pop(), f = hv.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && hv[c + 1] < hv[c]) c++; if (hv[c] >= f) break; heap[i] = heap[c]; hv[i] = hv[c]; i = c } heap[i] = l; hv[i] = f } return n }
  const dist = (i, j) => Math.hypot(i + 0.5 - tx, j + 0.5 - tz)
  gS[s] = 0; from[s] = -1; mark[s] = run; push(s, dist(sx, sz)); let best = s, bd = dist(sx, sz), n = 0
  while (heap.length && n++ < limit) {
    const c = pop(); if (shut[c] === run) continue; shut[c] = run
    const ci = c % SIZE, cj = (c / SIZE) | 0, d = dist(ci, cj); if (d < bd) { bd = d; best = c }
    if (d <= Math.max(reach, 0.71)) { best = c; bd = 0; break }
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) continue
      const k = j * SIZE + i; if (BLOCK[k] || shut[k] === run) continue; if (di && dj && (BLOCK[cj * SIZE + i] || BLOCK[j * SIZE + ci])) continue
      const g = gS[c] + (di && dj ? 1.414 : 1); if (mark[k] === run && gS[k] <= g) continue; mark[k] = run; gS[k] = g; from[k] = c; push(k, g + dist(i, j))
    }
  }
  if (bd > 0 && reach > 0) return null
  const out = []; for (let c = best; c !== -1 && c !== s; c = from[c]) out.push([(c % SIZE) + 0.5, ((c / SIZE) | 0) + 0.5]); return out.reverse()
}
/** The spots you pass on the way from a to b: the gates between their zones, then b. */
export function legs(a, b) { const u = zoneAt(a.x, a.z), v = zoneAt(b.x, b.z), out = []; if (u < v) for (let n = u; n < v; n++) out.push(GATES[n]); else for (let n = u - 1; n >= v; n--) out.push(GATES[n]); return [...out.filter((g) => Math.hypot(g.x - a.x, g.z - a.z) > 4), b] }
/** Rough walking distance, going round through the gates. */
export function walkDist(a, b) { let d = 0, p = a; for (const q of legs(a, b)) { d += Math.hypot(q.x - p.x, q.z - p.z); p = q } return d * 1.2 }
/** Drop anything to gather that ended up on a scrap of land you cannot walk to. */
function prune() {
  const ok = new Uint8Array(SIZE * SIZE), q = [(START.z | 0) * SIZE + (START.x | 0)]; ok[q[0]] = 1
  while (q.length) { const c = q.pop(); for (const d of [1, -1, SIZE, -SIZE]) { const k = c + d; if (k >= 0 && k < ok.length && !ok[k] && !BLOCK[k]) { ok[k] = 1; q.push(k) } } }
  const near = (o, R) => { for (let j = -R; j <= R; j += 0.5) for (let i = -R; i <= R; i += 0.5) if (Math.hypot(i, j) <= R && ok[Math.floor(o.z + j) * SIZE + Math.floor(o.x + i)]) return true }
  for (let i = nodes.length - 1; i >= 0; i--) if (!near(nodes[i], 1.6)) nodes.splice(i, 1)
  // somewhere to stand: the middle of a tile you can walk to, just as the path-finder counts it
  const stand = (x, z, R) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = Math.floor(x) + i, b = Math.floor(z) + j; if (ok[b * SIZE + a] && Math.hypot(a + 0.5 - x, b + 0.5 - z) <= R) return true } return false }
  for (const n of nodes) if (n.type.startsWith('fish')) moor(n, stand)
}
let made = false
export function buildWorld() { if (made) return; made = true; layout(); pave(); carve(); populate(); prune(); for (let n = 1; n < 7; n++) setGate(n, false) }
export const levelOfNode = (n) => NODES[n.type].level
