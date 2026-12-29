import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
// Model files keep their names, so each address carries a stamp of what is in it: a browser never shows last week's town.
const at = new URL('./public/models/', import.meta.url), stamps = Object.fromEntries(readdirSync(at).map((f) => [f, createHash('md5').update(readFileSync(new URL(f, at))).digest('hex').slice(0, 8)]))
export default { base: './', build: { chunkSizeWarningLimit: 1500 }, define: { __STAMPS__: JSON.stringify(stamps) } }
