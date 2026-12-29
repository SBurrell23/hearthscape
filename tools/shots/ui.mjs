// Every window, and which of them have to scroll: node tools/shoot.mjs tools/shots/ui.mjs [width] [height]
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page, shot, [w = 1440, h = 860]) => {
  await page.setViewport({ width: +w, height: +h }); const { snap, sheet } = sheets(page); await start(page); await jump(page, 4)
  await page.evaluate(() => { const { game: g, Q } = __hearth; Object.assign(g.p.bank, { ore1: 40, ore2: 22, wood3: 60, bar3: 12, gem2: 4, cog: 3, gold: 0 }); delete g.p.bank.gold; const l = Q.TASKS.filter((t) => t.zone === 4); g.f.tasks[l[0].id] = { s: 'done', n: 9 }; g.f.tasks[l[1].id] = { s: 'on', n: 1 }; g.f.tasks[l[2].id] = { s: 'on', n: 0 }; for (const b of __hearth.W.boxes.slice(0, 5)) g.f.boxes[b.id] = true; for (const l of __hearth.W.landmarks.filter((l) => l.zone < 4 && l.study)) g.f.studied[l.id] = true })
  const over = () => page.evaluate(() => [...document.querySelectorAll('#body,.modal>main,.list,.info,.page,.navs')].filter((e) => e.scrollHeight > e.clientHeight + 2).map((e) => `${e.id || e.className || e.tagName} ${e.scrollHeight}/${e.clientHeight}`).join(', '))
  let n = 0; const go = async (name, f, clip) => { await page.evaluate(f); await wait(350); const o = await over(); if (o) console.log(name, 'scrolls:', o); await snap(name, clip); if (++n % 6 === 0) await sheet(`ui${w}_${n / 6}`) }
  for (const k of ['smithing', 'ranging', 'thieving', 'vitality']) await go('skill ' + k, `__hearth.ui.open('skill','${k}')`)
  await go('forge', `__hearth.ui.close();__hearth.ui.open('station','forge')`); await go('bench', `__hearth.ui.open('station','bench')`); await go('hearth', `__hearth.game.f.oaths[4]=false;__hearth.ui.open('hearth',4)`); await go('board', `__hearth.ui.open('board',4)`)
  for (const r of ['i', 'n', 's']) await go('talk ' + r, `__hearth.ui.open('talk','${r}4')`)
  await go('bank', `__hearth.ui.open('bank')`); await go('quests', `__hearth.ui.open('quests')`); await go('town quests', `__hearth.ui.modal.page='z4';__hearth.ui.refresh()`); await go('pages', `__hearth.ui.modal.page='pages';__hearth.ui.refresh()`); await go('map', `__hearth.ui.open('map')`); await go('uses', `__hearth.ui.open('uses','ore4')`); await go('settings', `__hearth.ui.open('set')`)
  await go('gear', `__hearth.ui.close();__hearth.ui.tab='gear';__hearth.ui.refresh()`); await go('skills', `__hearth.ui.tab='skills';__hearth.ui.refresh()`); await sheet(`ui${w}_4`)
}
