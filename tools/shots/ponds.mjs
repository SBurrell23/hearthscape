// The fishing pond of every land, with its shoals: node tools/shoot.mjs tools/shots/ponds.mjs
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page) => { const { snap, sheet } = sheets(page); await start(page); await page.evaluate(() => { document.querySelector('#log').style.display = 'none' })
  for (let z = 1; z < 8; z++) { const at = await page.evaluate((z) => { const l = __hearth.game.nodes.filter((n) => n.type === 'fish' + z); return { x: l.reduce((a, n) => a + n.x, 0) / l.length, z: l.reduce((a, n) => a + n.z, 0) / l.length } }, z); await jump(page, z, { at, dz: 0, zoom: 9.5, time: 100 }); await wait(4300); await snap('pond ' + z, { x: 330, y: 130, width: 690, height: 600 }) } await sheet('ponds', 3, 690) }
