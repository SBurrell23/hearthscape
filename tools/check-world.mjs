// Can everything be walked to, with every gate open? Draws the map as text with --map <zone>.
import * as W from '../src/sim/world.js'
W.buildWorld(); for (let n = 1; n < 7; n++) W.setGate(n, true)
const flood = new Uint8Array(W.SIZE * W.SIZE), q = [((W.START.z | 0) * W.SIZE + (W.START.x | 0))]; flood[q[0]] = 1
while (q.length) { const c = q.pop(); for (const d of [1, -1, W.SIZE, -W.SIZE]) { const k = c + d; if (k >= 0 && k < flood.length && !flood[k] && !W.BLOCK[k]) { flood[k] = 1; q.push(k) } } }
const near = (o, R) => { for (let j = -R; j <= R; j += 0.5) for (let i = -R; i <= R; i += 0.5) if (Math.hypot(i, j) <= R && flood[Math.floor(o.z + j) * W.SIZE + Math.floor(o.x + i)]) return true }
let bad = 0; const chk = (l, R, n) => { for (const o of l) if (!near(o, R)) { bad++; console.log('unreachable', n, o.id ?? o.model, o.x, o.z) } }
chk(W.nodes.filter((n) => !n.type.startsWith('fish')), 1.6, 'node'); chk(W.nodes.filter((n) => n.type.startsWith('fish')), 2.5, 'shoal'); chk(W.mobSpawns, 0.8, 'mob'); chk(W.npcs, 1.8, 'npc'); chk(W.landmarks.filter((l) => l.study), 4.8, 'landmark'); chk(W.boxes, 1.8, 'box')
for (let z = 1; z < 8; z++) chk(Object.entries(W.towns[z].slots).map(([id, p]) => ({ id: z + id, ...p })), 1.9, 'slot')
const c = {}; for (const n of W.nodes) c[n.type] = (c[n.type] ?? 0) + 1; console.log(Object.entries(c).filter(([, n]) => n < 5).map((x) => x.join(':')).join(' '))
console.log(`${W.nodes.length} nodes, ${W.mobSpawns.length} creatures, ${W.npcs.length} folk, ${W.landmarks.length} landmarks, ${[...W.decor.values()].reduce((a, l) => a + l.length, 0)} plants and props, ${bad} unreachable`)
const m = process.argv.indexOf('--map'); if (m > 0) { const t = W.towns[process.argv[m + 1]], R = 24; for (let j = -R; j <= R; j++) { let s = ''; for (let i = -R; i <= R; i++) { const x = t.x + i, z = t.z + j, h = (l) => l.find((o) => Math.floor(o.x) === Math.floor(x) && Math.floor(o.z) === Math.floor(z)); const n = h(W.npcs), sl = Object.entries(t.slots).find(([, p]) => Math.floor(p.x) === Math.floor(x) && Math.floor(p.z) === Math.floor(z)); s += (n ? n.id[0].toUpperCase() : sl ? sl[0][0] : W.isBlocked(x, z) ? '#' : W.roadDist(x, z) < 1.4 ? '.' : ' ') + ' ' } console.log(s) } }
process.exit(bad ? 1 : 0)
