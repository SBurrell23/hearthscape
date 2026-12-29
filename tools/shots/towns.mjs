// Every town square from the middle: node tools/shoot.mjs tools/shots/towns.mjs [zones] [time]
import { start, jump, wait, sheets } from './lib.mjs'
export default async (page, shot, [zs = '1234567', time]) => {
  const { snap, sheet } = sheets(page); await start(page); let n = 0
  for (const z of zs) { console.log(z, await jump(page, +z, { zoom: 12, time: time ? +time : undefined })); await wait(2600); await snap('town ' + z); if (++n % 4 === 0) await sheet('towns' + (n / 4)) } if (n % 4) await sheet('towns' + (((n / 4) | 0) + 1))
}
