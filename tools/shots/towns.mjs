// Every town square, or one closer up: node tools/shoot.mjs tools/shots/towns.mjs [lands, such as 1234] [time] [zoom] [slot to stand by]
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page, shot, [lands = '1234567', time = '100', zoom = '8.7', slot]) => {
  const { snap, sheet } = sheets(page); await page.setViewport({ width: 1440, height: 860 }); await start(page)
  for (const z of lands) { const at = slot && (await page.evaluate((z, s) => { const p = __hearth.W.towns[z].slots[s]; return { x: p.x, z: p.z } }, +z, slot)); await jump(page, +z, { time: +time, zoom: +zoom, ...(at ? { at, dx: 1.4, dz: 1.4 } : {}) }); await page.evaluate(() => { document.querySelector('#ui').style.opacity = 0 }); await wait(1500); await snap(`town ${z}`) }
  const fps = await page.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = () => (performance.now() - t > 1000 ? r(n) : (n++, requestAnimationFrame(f))); f() })); await sheet(`towns_${lands}_${slot ?? time}`, lands.length > 1 ? 2 : 1); console.log('frames a second', fps)
}
