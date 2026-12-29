// Companions following along, the gear menu and a trader's stock: node tools/shoot.mjs tools/shots/pets.mjs
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page) => {
  await start(page); const { snap, sheet } = sheets(page), S = (f, ...a) => page.evaluate(f, ...a)
  for (let z = 1; z < 8; z++) { await jump(page, z, { at: 'node', type: 'ore' + z, dz: 3, zoom: 3.6, time: 200 }); await S((z) => { const g = __hearth.game; g.f.made['pet' + z] = 1; g.p.gear.pet = 'pet' + z; g.moveTo(g.p.x + 5, g.p.z) }, z); await wait(5200); await snap(`pet${z}`, { x: 320, y: 170, width: 600, height: 400 }) } await sheet('pets', 3, 640)
  await jump(page, 4, { zoom: 8, time: 200 }); await wait(4600); await S(() => { const g = __hearth.game; for (const k of [1, 2, 4]) g.f.made['pet' + k] = 1; g.p.gear.pet = 'pet2' })
  for (const t of ['pack', 'gear', 'skills']) { await S((t) => { __hearth.ui.tab = t; __hearth.ui.refresh() }, t); await wait(300); await snap(t) } await sheet('panel', 3, 1000)
  for (const w of ['g4', 's4', 's1']) { await S((w) => { __hearth.ui.close(); __hearth.ui.open('talk', w); __hearth.ui.modal.tab = 'buy'; __hearth.ui.refresh() }, w); await wait(300); await snap(w) }
  await S(() => { __hearth.ui.close(); __hearth.ui.tab = 'pack'; __hearth.ui.refresh() }); const b = await S(() => { const r = document.querySelector('#body [data-slot="0"]').getBoundingClientRect(); return [r.x + 20, r.y + 20] }); await page.mouse.click(...b, { button: 'right' }); await wait(200); await snap('menu'); await sheet('trade', 2, 1000)
}
