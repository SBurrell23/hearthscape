// Title, first minute and a few windows: node tools/shoot.mjs tools/shots/first.mjs
export default async (page, shot) => {
  await page.goto('http://localhost:5190/?test=1'); await page.waitForSelector('#new', { timeout: 40000 }); await new Promise((r) => setTimeout(r, 1500)); await shot('title'); await page.click('#new'); await new Promise((r) => setTimeout(r, 5200)); await shot('start')
}
