// Renders every song offline and plays every effect: node tools/shoot.mjs tools/shots/sound.mjs
export default async (page) => {
  await page.goto('http://localhost:5190/?test=1'); await page.waitForSelector('#new', { timeout: 40000 }); await page.click('#new')
  const r = await page.evaluate(async () => { const { A } = __hearth, { SONGS } = await import('/src/client/songs.js'), o = []; for (const id of Object.keys(SONGS)) o.push(JSON.stringify(await A.measure(id))); A.start(); await new Promise((r) => setTimeout(r, 300)); const bad = []; for (const k of Object.keys(A.FX)) { try { A.FX[k]() } catch (e) { bad.push(k + ' ' + e.message) } } const src = (await (await fetch('/src/client/main.js')).text()) + (await (await fetch('/src/client/ui.js')).text()) + (await (await fetch('/src/sim/game.js')).text()); const used = [...src.matchAll(/(?:A\.fx|sound: ?|s\.sound|t: 'sound', \w+: )\(?'(\w+)'/g)].map((m) => m[1]); return { o, bad, missing: [...new Set(used)].filter((u) => !A.FX[u]) } })
  console.log(r.o.join('\n')); console.log('failed effects:', r.bad, 'used but missing:', r.missing)
}
