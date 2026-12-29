// Every written line must fill whole bars, and the parts must fit the chords: node tools/check-songs.mjs
import { SONGS } from '../src/client/songs.js'
let bad = 0
for (const [id, s] of Object.entries(SONGS)) { if (s.drums && s.drums[0].length !== s.meter) { bad++; console.log(id, 'drums', s.drums[0].length) }
  for (const [inst, , , n] of s.parts) if (typeof n === 'string') { const words = n.split(/\s+/); let at = 0; for (const w of words) { const [a, d] = w.split(':'); if (!(+d > 0) || !/^(-|[A-G]#?\d)$/.test(a)) { bad++; console.log(id, inst, w) } at += +d } const L = s.chords.length * s.meter; if (at % s.meter || (at % L && L % at)) { bad++; console.log(id, inst, 'length', at, 'of', L) } } else { const v = n.arp?.split(' ').length ?? n.stab?.length ?? n.bass?.split(' ').reduce((a, w) => a + +w.split(':')[1], 0); if (v && v !== s.meter) { bad++; console.log(id, inst, 'pattern', v) } } }
console.log(bad ? bad + ' problems' : 'all songs fit'); process.exit(bad ? 1 : 0)
