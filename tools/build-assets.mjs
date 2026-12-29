// Rebuilds public/models/*.glb and art/*.blend from tools/blender/*.py, several packs at once.
//   npm run assets            all packs        npm run assets -- items flora1   just these
// Set BLENDER to a blender executable to override auto-detection.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { scrub } from './scrub-blend.mjs'
const root = resolve(import.meta.dirname, '..'), dir = join(root, 'tools/blender')
const home = 'C:/Program Files/Blender Foundation'
const found = existsSync(home) ? readdirSync(home).sort().reverse().map((d) => join(home, d, 'blender.exe')).find(existsSync) : null
const blender = process.env.BLENDER ?? found ?? 'blender'
const all = readdirSync(dir).filter((f) => f.endsWith('.py') && !['build.py', 'lowpoly.py', 'kit.py', 'wild.py', 'stuff.py'].includes(f)).map((f) => f.slice(0, -3))
const todo = process.argv.length > 2 ? process.argv.slice(2) : [...all]
let bad = 0
const run = (name) => new Promise((done) => {
  const p = spawn(blender, ['--background', '--factory-startup', '--python', join(dir, 'build.py'), '--', root, name]); let out = ''
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d))
  p.on('close', () => { const ok = out.includes('PACK-OK'); if (!ok) { bad++; console.log(out.slice(out.indexOf('PACK-ERROR')).slice(0, 2500)) } else { scrub(join(root, `art/${name}.blend`)); pack(name) } done() })
})
/** The browser gets a gzipped copy; the plain .glb goes away. */
function pack(name) { const f = join(root, `public/models/${name}.glb`), z = gzipSync(readFileSync(f), { level: 9 }); writeFileSync(f.replace('.glb', '.bin'), z); rmSync(f); console.log(name, 'ok', Math.round(z.length / 1024) + ' KB') }
await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) await run(todo.shift()) }))
writeFileSync(join(root, 'public/models/packs.json'), JSON.stringify(all.filter((n) => existsSync(join(root, `public/models/${n}.bin`)))))
process.exit(bad ? 1 : 0)
