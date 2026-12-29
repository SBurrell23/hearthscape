// How a sword cuts and a staff casts: where the hands and the weapon are at every moment, and the light they leave behind.
import * as THREE from 'three'
export const SPELL = ['', '#d8fff0', '#c0d0ff', '#b8f04a', '#f0b080', '#ffe06a', '#9af0ff', '#c88aff', '#ffe890']
const seg = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t) }
/* A row: the time in seconds, 0 being the blow; right hand; which way the weapon points; the axis it turns about; left hand;
   then lean, twist, step forward and crouch. The figure faces +z, and its right hand is at -x. */
const GUARD = [-0.2, 1.0, 0.36, 0.16, 0.85, 0.5, 1, 0, 0, 0.28, 1.0, 0.33, 0.05, -0.3, 0, 0.05]
const cut = (l) => [[-0.85, ...GUARD], ...l, [0.8, ...GUARD]]
export const CUTS = [
  cut([ // from over the right shoulder down across the body
    [-0.3, -0.35, 1.46, -0.06, -0.2, 0.7, -0.7, 0.7, 0.37, -0.19, 0.24, 1.26, 0.42, -0.02, -0.72, -0.04, 0.05], [-0.02, -0.36, 1.52, -0.12, -0.2, 0.55, -0.8, 0.7, 0.37, -0.19, 0.2, 1.28, 0.44, -0.04, -0.84, -0.06, 0.05],
    [0.045, -0.3, 1.55, 0.25, -0.35, 0.85, 0.35, 0.7, 0.37, -0.19, 0.28, 1.16, 0.3, 0.05, -0.45, 0.06, 0.07], [0.09, -0.06, 1.3, 0.54, 0.1, 0.3, 0.95, 0.7, 0.37, -0.19, 0.36, 1.05, 0.08, 0.13, -0.02, 0.15, 0.09],
    [0.17, 0.27, 0.92, 0.36, 0.72, -0.4, 0.5, 0.7, 0.37, -0.19, 0.42, 0.98, -0.12, 0.2, 0.52, 0.2, 0.11], [0.34, 0.31, 0.86, 0.28, 0.85, -0.42, 0.22, 0.7, 0.37, -0.19, 0.42, 0.98, -0.16, 0.2, 0.62, 0.2, 0.11]]),
  cut([ // backhand, level, from the left hip out to the right
    [-0.3, 0.2, 1.14, 0.26, 0.88, 0.25, -0.3, 0.2, -1, 0, 0.36, 1.0, 0.16, 0.05, 0.5, -0.02, 0.06], [-0.02, 0.24, 1.15, 0.2, 0.85, 0.22, -0.46, 0, -1, 0, 0.38, 1.0, 0.1, 0.05, 0.64, -0.04, 0.07],
    [0.045, 0.14, 1.2, 0.45, 0.8, 0.1, 0.55, 0, -1, 0, 0.36, 1.05, 0.12, 0.08, 0.4, 0.06, 0.08], [0.09, -0.12, 1.22, 0.54, -0.05, 0.05, 1, 0, -1, 0, 0.32, 1.08, 0.2, 0.1, 0.02, 0.13, 0.09],
    [0.17, -0.48, 1.28, 0.26, -0.9, 0.18, 0.25, 0, -1, 0, 0.3, 1.1, 0.32, 0.07, -0.5, 0.16, 0.08], [0.34, -0.54, 1.3, 0.14, -0.92, 0.25, -0.2, 0, -1, 0, 0.28, 1.1, 0.36, 0.06, -0.62, 0.16, 0.08]]),
  cut([ // both hands, up over the head and straight down
    [-0.34, -0.09, 1.64, 0.1, 0, 0.75, -0.65, 1, 0, 0, -0.03, 1.56, 0.17, -0.08, -0.14, -0.04, 0.03], [-0.02, -0.09, 1.72, 0.0, 0, 0.35, -0.95, 1, 0, 0, -0.03, 1.68, 0.1, -0.15, -0.16, -0.07, 0.03],
    [0.045, -0.08, 1.7, 0.3, 0, 1, 0.3, 1, 0, 0, -0.02, 1.6, 0.27, 0.02, -0.1, 0.08, 0.06], [0.09, -0.05, 1.34, 0.52, 0, 0.35, 0.95, 1, 0, 0, 0.0, 1.29, 0.41, 0.19, -0.02, 0.19, 0.12],
    [0.17, -0.02, 0.84, 0.46, 0.03, -0.5, 0.85, 1, 0, 0, 0.03, 0.9, 0.36, 0.34, 0.06, 0.24, 0.16], [0.34, -0.02, 0.8, 0.44, 0.03, -0.56, 0.8, 1, 0, 0, 0.03, 0.87, 0.35, 0.34, 0.08, 0.24, 0.16]]),
]
const STAFF = [-0.3, 0.98, 0.3, -0.06, 1, 0.08, 0, 0, 0, 0.22, 1.08, 0.36, 0.05, -0.28, 0, 0.05]
/* Gather light at the head of the staff, lean back with it, then drive it at the target. */
export const CAST = [[-0.85, ...STAFF], [-0.5, -0.3, 1.26, 0.2, -0.06, 0.97, -0.2, 0, 0, 0, 0.1, 1.3, 0.4, -0.02, -0.46, -0.04, 0.05], [-0.06, -0.31, 1.4, 0.02, -0.02, 0.86, -0.5, 0, 0, 0, 0.17, 1.38, 0.44, -0.09, -0.68, -0.08, 0.07],
  [0.08, -0.14, 1.36, 0.48, 0.03, 0.55, 0.84, 0, 0, 0, 0.32, 1.16, 0.1, 0.14, 0.08, 0.15, 0.1], [0.2, -0.08, 1.29, 0.54, 0.05, 0.32, 0.95, 0, 0, 0, 0.43, 1.06, -0.18, 0.19, 0.34, 0.19, 0.11], [0.4, -0.09, 1.28, 0.52, 0.05, 0.38, 0.93, 0, 0, 0, 0.42, 1.04, -0.17, 0.17, 0.32, 0.18, 0.1], [0.85, ...STAFF]]
const HEFT = [-0.24, 1.08, 0.36, -0.5, 0.42, 0.7, 1, 0, 0.3, -0.17, 1.02, 0.28, 0.1, -0.35, 0, 0.07]
/* An axe laid into a trunk from the side, both hands on the haft. Time runs from 0 to 1 through one stroke, and instead of an axis there is the way the edge faces.
   Stuck in the wood a moment, wrenched out, round to the right and back, then level across into the trunk just as the chips fly. */
export const CHOP = [[0, -0.16, 1.02, 0.5, -0.22, 0.02, 0.97, 1, 0, 0.1, -0.13, 1.02, 0.38, 0.2, 0.2, 0.1, 0.13], [0.14, -0.17, 1.03, 0.47, -0.26, 0.1, 0.95, 1, 0, 0.1, -0.14, 1.02, 0.35, 0.17, 0.14, 0.08, 0.12], [0.32, ...HEFT],
  [0.58, -0.46, 1.2, 0.06, -0.72, 0.36, -0.5, 0.55, 0, -0.8, -0.36, 1.16, 0.13, 0.02, -0.92, -0.07, 0.08], [0.8, -0.47, 1.23, 0.0, -0.6, 0.34, -0.72, 0.75, 0, -0.65, -0.38, 1.19, 0.08, 0.0, -1.02, -0.09, 0.09],
  [0.89, -0.44, 1.16, 0.26, -0.98, 0.12, 0.05, 0.1, 0, 1, -0.33, 1.13, 0.25, 0.08, -0.6, 0.02, 0.1], [0.96, -0.2, 1.04, 0.5, -0.36, 0.02, 0.92, 1, 0, 0.35, -0.16, 1.03, 0.38, 0.19, 0.12, 0.1, 0.13], [1, -0.16, 1.02, 0.5, -0.22, 0.02, 0.97, 1, 0, 0.1, -0.13, 1.02, 0.38, 0.2, 0.2, 0.1, 0.13]]
/** The row at time x, on a smooth curve through the ones around it. */
export function at(rows, x, out = []) {
  const n = rows.length; if (x <= rows[0][0]) x = rows[0][0]; if (x >= rows[n - 1][0]) x = rows[n - 1][0]; let i = 0; while (i < n - 2 && x > rows[i + 1][0]) i++
  const a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[Math.min(n - 1, i + 2)], h = c[0] - b[0], t = (x - b[0]) / h, t2 = t * t, t3 = t2 * t
  // no slope where a movement turns round, so nothing swings past its mark
  const slope = (p, q, r, j) => { const u = (q[j] - p[j]) / (q[0] - p[0] || 1), v = (r[j] - q[j]) / (r[0] - q[0] || 1); return u * v <= 0 ? 0 : (2 * u * v) / (u + v) }
  for (let j = 1; j < b.length; j++) out[j - 1] = b[j] * (2 * t3 - 3 * t2 + 1) + c[j] * (3 * t2 - 2 * t3) + h * ((i ? slope(a, b, c, j) : 0) * (t3 - 2 * t2 + t) + (i < n - 2 ? slope(b, c, d, j) : 0) * (t3 - t2)); return out
}
const N = 20, R = [], A = new THREE.Vector3(), B = new THREE.Vector3(), light = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, ...o })
/** The arc a blade leaves in the air, worked out from the cut itself so it is smooth at any frame rate. */
export function sweep() {
  const g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(N * 9), 3), c = new THREE.BufferAttribute(new Float32Array(N * 12), 4), ix = []; for (let i = 0; i < N - 1; i++) for (const k of [0, 1]) { const q = i * 3 + k; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3) }
  g.setAttribute('position', p); g.setAttribute('color', c); g.setIndex(ix); const m = new THREE.Mesh(g, light({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 3; m.visible = false
  m.trace = (rows, x, len, size) => {
    const f = 1 - seg(x, 0.13, 0.36); m.visible = x > 0.02 && f > 0; if (!m.visible) return; const to = Math.min(x, 0.2), from = Math.max(0.0, to - 0.12)
    for (let i = 0; i < N; i++) { const q = i / (N - 1); at(rows, from + (to - from) * q, R); A.set(R[0], R[1], R[2] + R[14]); B.set(R[3], R[4], R[5]).normalize(); [0.42, 0.8, 1].forEach((l, k) => { p.setXYZ(i * 3 + k, (A.x + B.x * len * l) * size, (A.y + B.y * len * l) * size, (A.z + B.z * len * l) * size); c.setXYZW(i * 3 + k, 1, 0.98, 0.9, q ** 1.6 * f * [0, 0.42, 0.85][k]) }) } p.needsUpdate = c.needsUpdate = true
  }
  return m
}
/** Light drawn in to the head of a staff, and the flash as it leaves. */
export function charge(col) {
  const g = new THREE.Group(), ball = new THREE.IcosahedronGeometry(0.075, 1), dot = new THREE.OctahedronGeometry(0.022), core = new THREE.Mesh(ball, light({ color: '#ffffff' })), halo = new THREE.Mesh(ball, light({ color: col, opacity: 0.45 })), dots = Array.from({ length: 9 }, () => new THREE.Mesh(dot, light({ color: col }))); g.add(core, halo, ...dots); g.position.y = 0.8
  /* k: how much is gathered, 0 to 1. x: seconds since it was let go. */
  g.set = (k, x, T) => { const out = x < 0.2 ? 1 - seg(x, 0.06, 0.2) : 0, on = Math.max(k, out); g.visible = on > 0.01; if (!g.visible) return; core.scale.setScalar(0.25 + on * 0.75 + (out ? seg(x, 0, 0.08) * 0.5 : Math.sin(T * 23) * 0.06)); halo.scale.setScalar((0.5 + on * 1.5) * (1 + Math.sin(T * 17) * 0.08) + (out ? seg(x, 0, 0.2) * 1.6 : 0)); core.material.opacity = on; halo.material.opacity = on * 0.42; dots.forEach((d, i) => { const q = (T * 1.5 + i / 9) % 1, r = 0.42 * (1 - q), a = i * 2.4 + q * 5; d.position.set(Math.cos(a) * r, Math.sin(i * 1.9 + q * 3) * r * 0.8, Math.sin(a) * r); d.scale.setScalar(Math.sin(q * Math.PI)); d.visible = !out && k > 0.05; d.material.opacity = Math.min(1, k * 1.6) }) }
  return g
}
