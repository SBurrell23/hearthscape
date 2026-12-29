// Craft X, the villager menus, the chapter checklist and the thieving dial: node tools/shoot.mjs tools/shots/new.mjs
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page) => {
  await page.setViewport({ width: 1440, height: 860 }); page.on('pageerror', (e) => console.log('ERR', e.message)); const { snap, sheet } = sheets(page); await start(page); await jump(page, 3, { step: 4 })
  const go = async (n, f) => { const r = await page.evaluate(f); await wait(450); await snap(n); if (r !== undefined && r !== null) console.log(n, JSON.stringify(r)) }
  await page.evaluate(() => { const { game: g } = __hearth; g.p.bank.ore3 = 60; g.p.bank.ore2 = 40; g.p.bank.wood3 = 60 })
  await go('forge, amount 7', () => { const { ui, game: g, W } = __hearth, f = W.towns[3].slots.forge; g.p.x = f.x + 1; g.p.z = f.z + 1; ui.open('station', 'forge'); const b = [...document.querySelectorAll('.modal [data-a^="sel:"]')].map((e) => e.dataset.a.slice(4)).filter((i) => g.canTimes(i) > 1); ui.act('sel', [b[0]], {}); ui.refresh(); return b }); await page.evaluate(() => { const i = document.querySelector('[data-amt]'); i.value = '7'; i.dispatchEvent(new Event('input', { bubbles: true })) }); await wait(400); await snap('typed 7')
  console.log('amount', await page.evaluate(() => { const i = document.querySelector('[data-amt]'); return [i.value, __hearth.ui.amt, [...document.querySelectorAll('.amt [data-a], [data-a^=make]')].map((b) => b.dataset.a + '=' + b.textContent.trim())] }))
  const folk = await page.evaluate(() => { const { W, Q } = __hearth, l = W.npcs.filter((n) => n.zone === 3), has = new Set(Q.TASKS.map((t) => t.npc ?? t.by ?? t.from)); return l.map((n) => n.id + (has.has(n.id) ? '*' : '')) }); console.log('folk', folk.join(' '))
  for (const r of ['s3', 'n3', 'i3']) await go('talk ' + r, `__hearth.ui.open('talk','${r}'); [...document.querySelectorAll('.modal [data-a^=tab], .modal [data-a^=sub], .modal .on')].map(b=>b.textContent.trim()).slice(0,5)`)
  await go('story page', () => { __hearth.ui.open('quests') }); await go('town page', () => { __hearth.ui.modal.page = 'z3'; __hearth.ui.refresh() })
  await page.evaluate(() => { __hearth.ui.close() })
  await sheet('new', 2)
  const at = await page.evaluate(() => { const { W, game: g } = __hearth, l = W.landmarks.find((l) => l.model === 'shop1'), n = g.nodes.find((n) => n.type === 'folk1'); return [{ x: l.x, z: l.z }, { x: n.x, z: n.z }] })
  await jump(page, 1, { at: at[0], dx: -2, dz: 3, time: 100, zoom: 4 }); await wait(1200); await snap('stall')
  await jump(page, 1, { at: at[1], dx: 1, dz: 1, time: 100, zoom: 4 }); await page.evaluate(() => { const { game: g } = __hearth, n = g.nodes.filter((n) => n.type === 'folk1').sort((a, b) => Math.hypot(a.x - g.p.x, a.z - g.p.z) - Math.hypot(b.x - g.p.x, b.z - g.p.z))[0]; window.pocket = n; g.use('gather', n.id) })
  for (let k = 0; k < 12 && !(await page.evaluate(() => !!__hearth.game.lock)); k++) await wait(400)
  await snap('dial'); console.log('lock', await page.evaluate(() => { const l = __hearth.game.lock; return l && Object.keys(l).join() }), 'hits', await page.evaluate(() => pocket.hits))
  await page.evaluate(() => { const g = __hearth.game; pocket.hits = 0; pocket.back = g.time + 70; g.lock = null; g.stop() }); await wait(500); await snap('wary')
  await sheet('new_steal', 2)
}
