// How far every spot in the world is from the water's edge: metres into the water, or below zero, metres up the bank.
import { SIZE, WATER, height } from '../sim/world.js'
export const N = 1024, SPAN = 14, LAND = 6
const S = SIZE / N; let field
export function shore() {
  if (field) return field; const D = S * 1.414, wet = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) wet[j * N + i] = height((i + 0.5) * S, (j + 0.5) * S) < WATER ? 1 : 0
  const far = (v) => { const d = new Float32Array(N * N); for (let k = 0; k < d.length; k++) d[k] = wet[k] === v ? 99 : 0
    for (let j = 1; j < N; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (d[k]) d[k] = Math.min(d[k], d[k - 1] + S, d[k - N] + S, d[k - N - 1] + D, d[k - N + 1] + D) }
    for (let j = N - 2; j >= 0; j--) for (let i = N - 2; i > 0; i--) { const k = j * N + i; if (d[k]) d[k] = Math.min(d[k], d[k + 1] + S, d[k + N] + S, d[k + N + 1] + D, d[k + N - 1] + D) } return d }
  const a = far(1), b = far(0), s = new Float32Array(N * N), t = new Float32Array(N * N); for (let k = 0; k < s.length; k++) s[k] = Math.max(-LAND, Math.min(SPAN - LAND, a[k] - b[k]))
  for (let n = 0; n < 3; n++) { for (let k = 1; k < s.length - 1; k++) t[k] = (s[k - 1] + s[k] * 2 + s[k + 1]) / 4; for (let k = N; k < s.length - N; k++) s[k] = (t[k - N] + t[k] * 2 + t[k + N]) / 4 }
  return (field = s)
}
export function shoreDist(x, z) { const s = shore(), u = Math.max(0, Math.min(N - 1.001, x / S - 0.5)), v = Math.max(0, Math.min(N - 1.001, z / S - 0.5)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * N + i; return (s[k] * (1 - f) + s[k + 1] * f) * (1 - g) + (s[k + N] * (1 - f) + s[k + N + 1] * f) * g }
