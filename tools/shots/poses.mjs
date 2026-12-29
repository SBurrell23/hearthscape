// The hero at work, close up: node tools/shoot.mjs tools/shots/poses.mjs [set]
import { start, jump, wait, sheets } from './lib.mjs'
const box = { x: 420, y: 130, width: 640, height: 560 }
export default async (page, shot, [set = 'fight']) => {
  const { snap, sheet } = sheets(page); await start(page)
  const act = (kind, sel) => page.evaluate((kind, sel) => { const { game: g, W } = __hearth, p = g.p, l = kind === 'fight' ? g.mobs.filter((m) => !m.dead) : kind === 'gather' ? g.nodes.filter((n) => !n.back) : [], t = l.filter((o) => o.type === sel).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (t) { t.hp = t.max = 9999; g.use(kind, t.id) } g.p.hp = 9999 }, kind, sel)
  const F = { fight: [['m1a', 1, 'melee'], ['m1a', 1, 'ranging'], ['m2a', 2, 'magic'], ['m3c', 3, 'melee'], ['m5b', 5, 'ranging'], ['m6a', 6, 'magic']], boss: [1, 2, 3, 4, 5, 6, 7].map((z) => ['b' + z, z, ['melee', 'ranging', 'magic'][z % 3]]), mobs: [2, 3, 4, 5, 6, 7].map((z) => ['m' + z + 'b', z, 'melee']) }[set]
  const G = { gather: [['wood1', 1], ['ore2', 2], ['fish3', 3], ['crit4', 4], ['ess5', 5], ['herb6', 6]], steal: [['folk1', 1], ['stall2', 2], ['folk4', 4], ['folk5', 5], ['folk7', 7], ['gem7', 7]] }[set]
  for (const [t, z, st] of F ?? G) { await jump(page, z, { at: F ? 'mob' : 'node', type: t, zoom: t[0] === 'b' ? 7 : 5.5, style: st, dz: 2.4, fight: 1, time: 100 }); await wait(500); await act(F ? 'fight' : 'gather', t); await wait(st === 'melee' ? 2150 : 2700); if (F) { await wait(200); await snap(`${t} ${st}`, box); if (set === 'fight') { await wait(330); await snap(`${t} later`, box) } } else { await snap(t, box); await wait(500); await snap(t + ' later', box) } }
  if (set === 'steal') { await jump(page, 1, { zoom: 5.5, time: 100 }); await page.evaluate(() => { __hearth.game.stun = 2.6; __hearth.game.p.stun = 2.6; __hearth.game.f.stun = 2.6 }); await wait(500); await snap('stun?', box) }
  await sheet('poses_' + set, 4, 480)
}
