// Water in every land: node tools/shoot.mjs tools/shots/water.mjs <name> [day|night|cost]
import { start, jump, wait, sheets } from './lib.mjs'
/** The shore spot nearest a town with open water beside it. */
const shore = (page, z) => page.evaluate((z) => { const { W } = __hearth, T = W.towns[z]; let best = null, bs = 1e9; for (let r = 12; r < 110; r += 2) for (let a = 0; a < 6.28; a += 0.12) { const x = T.x + Math.cos(a) * r, y = T.z + Math.sin(a) * r; if (x < 12 || y < 12 || x > 500 || y > 500 || W.isBlocked(x, y) || W.zoneAt(x, y) !== z) continue; let wet = 0; for (let i = -6; i <= 6; i += 2) for (let j = -6; j <= 6; j += 2) if (W.height(x + i, y + j) < -0.45) wet++; if (wet < 12) continue; const s = r - wet * 1.5; if (s < bs) { bs = s; best = [x, y] } } return best }, z)
export default async (page, shot, [name = 'water', set = 'day']) => {
  const { snap, sheet } = sheets(page); await start(page); await page.evaluate(() => { document.querySelector('#log').style.display = 'none' })
  for (const z of set === 'cost' ? [1, 3, 7] : [1, 2, 3, 4, 5, 6, 7]) { const at = await shore(page, z); if (!at) { console.log('no shore in', z); continue } await jump(page, z, { at: { x: at[0], z: at[1] }, dz: 0, zoom: 8.7, time: set === 'night' ? 590 : 100 }); await wait(set === 'cost' ? 1500 : 2700)
    if (set === 'cost') console.log(name, 'land', z, await page.evaluate(() => { const v = __hearth.view, r = v.renderer, gl = r.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < 120; i++) { const a = performance.now(); r.render(v.scene, v.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } t.sort((a, b) => a - b); return `${t[60].toFixed(2)} ms a frame` })); else await snap(`${name} ${z}`, { x: 330, y: 130, width: 690, height: 600 }) }
  if (set !== 'cost') await sheet(`${name}_${set}`, 3, 690)
}
