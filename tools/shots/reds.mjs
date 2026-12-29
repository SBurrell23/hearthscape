// Every shape of red ground, part way through. node tools/shoot.mjs tools/shots/reds.mjs
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page) => {
  await start(page); const { snap, sheet } = sheets(page)
  for (const [z, type, kind] of [[1, 'm1a', 'pounce'], [1, 'm1b', 'rush'], [1, 'm1c', 'sweep'], [2, 'm2b', 'slam'], [5, 'm5b', 'spit'], [3, 'b3', 'sweep'], [6, 'b6', 'spores'], [4, 'b4', 'quake'], [5, 'b5', 'rush']]) {
    await jump(page, z, { at: 'mob', type, dz: 2.6, zoom: 15, time: 200 }); await wait(700)
    await page.evaluate((type, kind) => { const { game: g, W, D } = window.__hearth, m = g.mobs.filter((q) => q.type === type).sort((a, b) => Math.hypot(a.x - g.p.x, a.z - g.p.z) - Math.hypot(b.x - g.p.x, b.z - g.p.z))[0]; g.rouse(m); m.sp = 99; m.hit = 99; g.special(m, D.MOBS[type], kind); for (const k of g.marks) { k.dur = 99; k.t = Math.max(k.t, 0) + 62; if (k.follow) { k.follow = false; k.x += 2.5 } } }, type, kind); await wait(700); await snap(`${type} ${kind}`)
  }
  await sheet('reds', 3, 640)
}
