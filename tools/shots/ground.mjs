// How things sit on the ground, and what a frame costs: node tools/shoot.mjs tools/shots/ground.mjs <name> [near|town|cost]
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page, shot, [name = 'ground', set = 'town']) => {
  const { snap, sheet } = sheets(page); await start(page); await page.evaluate(() => { document.querySelector('#log').style.display = 'none' })
  if (set === 'cost') {
    for (const z of [1, 4, 7]) { await jump(page, z, { zoom: 8.7, time: 100 }); await wait(1500); console.log(name, 'land', z, await page.evaluate(() => { const v = __hearth.view, r = v.renderer, gl = r.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < 120; i++) { const a = performance.now(); r.render(v.scene, v.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } t.sort((a, b) => a - b); return `${t[60].toFixed(2)} ms a frame, ${r.info.render.calls} calls` })) } return
  }
  for (const z of [1, 2, 3, 4, 5, 6, 7]) { await jump(page, z, { zoom: set === 'near' ? 5 : 8.7, time: 100, ...(set === 'near' ? { dx: 9, dz: 7 } : {}) }); await wait(2600); await snap(`${name} ${z}`, { x: 330, y: 130, width: 690, height: 600 }) }
  await sheet(`${name}_${set}`, 3, 640)
}
