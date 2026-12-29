// How things sit on the ground: a soft shade baked in where anything stands, worn earth around buildings, and a shade under everyone's feet.
import * as THREE from 'three'
import { SIZE, height } from '../sim/world.js'
import { mulberry32 } from '../sim/rng.js'
import { partsOf, has, shared } from './assets.js'

const CELL = 0.125, N = 2048, STEP = SIZE / N, prints = new Map()
/** The footprint of a model: how far every spot near it is from the parts that touch the ground, in its own space. */
function print(name) {
  if (prints.has(name)) return prints.get(name)
  const pts = [], v = [0, 1, 2].map(() => new THREE.Vector3()); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, top = 0
  for (const { geometry: g, local } of has(name) ? partsOf(name) : []) {
    const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(local); top = Math.max(top, v[k].y) }
      if (Math.min(v[0].y, v[1].y, v[2].y) > 0.3) continue
      const L = Math.min(80, Math.ceil(Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])) / 0.1) + 1)
      for (let a = 0; a <= L; a++) for (let b = 0; a + b <= L; b++) { const s = a / L, t = b / L, u = 1 - s - t; if (v[0].y * u + v[1].y * s + v[2].y * t > 0.3) continue; const x = v[0].x * u + v[1].x * s + v[2].x * t, z = v[0].z * u + v[1].z * s + v[2].z * t; pts.push(x, z); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z }
    }
  }
  let out = null
  if (pts.length) {
    const big = /^(hall|smithy|inn|lodge|tower|shop|home|post|camp_|st_|stall|gate|l\d_|crown)/.test(name), R = big ? 1.7 : Math.min(0.9, 0.22 + top * 0.16), reach = R + CELL * 2, w = Math.ceil((x1 - x0 + reach * 2) / CELL) + 1, h = Math.ceil((z1 - z0 + reach * 2) / CELL) + 1, d = new Float32Array(w * h).fill(99), ox = x0 - reach, oz = z0 - reach
    for (let i = 0; i < pts.length; i += 2) d[Math.round((pts[i + 1] - oz) / CELL) * w + Math.round((pts[i] - ox) / CELL)] = 0
    const S = CELL, D = CELL * 1.414, at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 99 : d[j * w + i])
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = Math.min(d[j * w + i], at(i - 1, j) + S, at(i, j - 1) + S, at(i - 1, j - 1) + D, at(i + 1, j - 1) + D)
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) d[j * w + i] = Math.min(d[j * w + i], at(i + 1, j) + S, at(i, j + 1) + S, at(i + 1, j + 1) + D, at(i - 1, j + 1) + D)
    out = { w, h, d, ox, oz, far: Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) + R, soft: big ? 0.85 : R, deep: big ? 1 : Math.min(1, 0.35 + top * 0.4), wear: big ? R : 0 }
  }
  prints.set(name, out); return out
}
/** One picture of the whole world: red is shade where things meet the ground, green is earth worn bare. Made once. */
export function shadeMap(cells) {
  if (shared.uShade.value) return
  const data = new Uint8Array(N * N * 2)
  for (const c of cells.values()) for (const o of c) {
    const f = print(o.m); if (!f) continue
    const s = o.s, cos = Math.cos(o.rot) / s, sin = Math.sin(o.rot) / s, r = f.far * s, i0 = Math.max(0, Math.floor((o.x - r) / STEP)), i1 = Math.min(N - 1, Math.ceil((o.x + r) / STEP)), j0 = Math.max(0, Math.floor((o.z - r) / STEP)), j1 = Math.min(N - 1, Math.ceil((o.z + r) / STEP))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + 0.5) * STEP - o.x, dz = (j + 0.5) * STEP - o.z, a = Math.round((dx * cos - dz * sin - f.ox) / CELL), b = Math.round((dx * sin + dz * cos - f.oz) / CELL); if (a < 0 || b < 0 || a >= f.w || b >= f.h) continue
      const d = f.d[b * f.w + a] * s, q = (j * N + i) * 2, k = 1 - d / f.soft; if (k > 0) data[q] = Math.max(data[q], k * k * f.deep * 255); if (f.wear && d < f.wear) data[q + 1] = Math.max(data[q + 1], (1 - d / f.wear) * 255)
    }
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; shared.uShade.value = t
}

/** Two tiling grains, blades of grass and grit. Red is tone, green and blue are which way the surface leans. */
export function grain(kind) {
  const s = 512, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), r = mulberry32(kind === 'blades' ? 7 : 19); c.width = c.height = s; g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); g.lineCap = 'round'
  const wrap = (x, y, q, f) => { for (const ox of x < q ? [0, s] : x > s - q ? [0, -s] : [0]) for (const oy of y < q ? [0, s] : y > s - q ? [0, -s] : [0]) f(x + ox, y + oy) }
  if (kind === 'blades') for (let i = 0; i < 5200; i++) { const v = 70 + r() * 125, a = -2.36 + (r() - 0.5) * 1.5, L = 10 + r() * 17; g.strokeStyle = `rgba(${v},${v},${v},.75)`; g.lineWidth = 2.5 + r() * 3; wrap(r() * s, r() * s, 32, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke() }) }
  else for (let i = 0; i < 2300; i++) { const peb = i > 1900, v = peb ? (r() < 0.6 ? 40 + r() * 40 : 185 + r() * 50) : 78 + r() * 100, q = peb ? 2.5 + r() ** 2 * 6 : 3 + r() ** 2 * 17, n = 5 + ((r() * 3) | 0), t = r() * 6; g.fillStyle = `rgba(${v},${v},${v},${peb ? 0.85 : 0.55})`; wrap(r() * s, r() * s, 22, (x, y) => { g.beginPath(); for (let k = 0; k < n; k++) g.lineTo(x + Math.cos(t + (k * 6.283) / n) * q, y + Math.sin(t + (k * 6.283) / n) * q * 0.75); g.fill() }) }
  const im = g.getImageData(0, 0, s, s), d = im.data, o = new Uint8Array(s * s * 4), H = (x, y) => d[(((y + s) % s) * s + ((x + s) % s)) * 4]
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const q = (y * s + x) * 4; o[q] = H(x, y); o[q + 1] = Math.max(0, Math.min(255, 128 + (H(x + 1, y) - H(x - 1, y)))); o[q + 2] = Math.max(0, Math.min(255, 128 + (H(x, y + 1) - H(x, y - 1)))); o[q + 3] = 255 }
  const t = new THREE.DataTexture(o, s, s); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t
}

/** A soft shade under each moving thing, all drawn in one go. */
export class Feet {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.35, 'rgba(0,0,0,.42)'); g.addColorStop(0.7, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64)
    const m = (this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 160)); m.frustumCulled = false; m.renderOrder = 0.5; m.count = 0; scene.add(m)
    this.wide = new Map(); this.q = new THREE.Quaternion(); this.up = new THREE.Vector3(0, 1, 0); this.n = new THREE.Vector3(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.t = new THREE.Matrix4()
  }
  start() { this.m.count = 0 }
  /** Lay a shade of this width on the ground under a point. */
  add(x, z, w) { if (this.m.count >= 160) return; const h = height(x, z); if (h < -0.3) return; this.n.set(height(x - 0.3, z) - height(x + 0.3, z), 0.6, height(x, z - 0.3) - height(x, z + 0.3)).normalize(); this.m.setMatrixAt(this.m.count++, this.t.compose(this.p.set(x, h + 0.025, z), this.q.setFromUnitVectors(this.up, this.n), this.s.set(w, 1, w))) }
  end() { this.m.instanceMatrix.needsUpdate = true }
}
