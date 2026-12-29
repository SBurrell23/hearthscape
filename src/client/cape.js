// The hero's cloak: a sheet of real cloth, pinned round the neck, kept off the back, arms and legs, with the feathers laid on it.
import * as THREE from 'three'
import { spawn } from './assets.js'
const C = 11, R = 12, N = C * R, LONG = 1.1, WIDE = (v) => 0.24 + 0.17 * v /* half its width, v of the way down; the feathers in folk.py are cut to the same pattern */
const LINKS = []; { const add = (a, b, k) => { const p = (i) => { const r = (i / C) | 0, v = r / (R - 1); return [((i % C) / (C - 1) * 2 - 1) * WIDE(v), v * LONG] }, [ax, ay] = p(a), [bx, by] = p(b); LINKS.push([a, b, Math.hypot(ax - bx, ay - by), k]) }
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; if (r + 1 < R) add(i, i + C, 1); if (c + 1 < C && r) add(i, i + 1, 0.9); if (r + 1 < R && c + 1 < C) { add(i, i + C + 1, 0.35); add(i + 1, i + C, 0.35) } if (r + 2 < R) add(i, i + 2 * C, 0.12); if (c + 2 < C && r) add(i, i + 2, 0.1) } }
const NECK = Array.from({ length: C }, (_, c) => { const a = ((c / (C - 1)) * 2 - 1) * 1.75; return new THREE.Vector3(Math.sin(a) * 0.15, 0.53 - 0.03 * Math.abs(Math.sin(a)), -Math.cos(a) * 0.14) })
const X0 = -0.44, Y0 = -0.3, STEP = 0.04, NX = 23, NY = 22, SKIN = 0.022, maps = new Map(), LIMBS = [['armL', 'foreL', 0.095], ['foreL', null, 0.075, 0.3], ['armR', 'foreR', 0.095], ['foreR', null, 0.075, 0.3], ['legL', 'shinL', 0.125], ['shinL', 'footL', 0.105], ['legR', 'shinR', 0.125], ['shinR', 'footR', 0.105]]
const V = new THREE.Vector3(), I = new THREE.Matrix4(), M = new THREE.Matrix4(), T = new THREE.Matrix4(), OUT = new THREE.Matrix4(), Q = new THREE.Vector3()
/** How far back an outfit reaches at every spot between hips and neck, worked out once from its own model. */
function back(name, torso) {
  if (maps.has(name)) return maps.get(name); const raw = new Float32Array(NX * NY).fill(0), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); torso.updateWorldMatrix(true, true); const inv = torso.matrixWorld.clone().invert()
  const put = (o) => { if (o.isMesh) { const p = o.geometry.attributes.position, x = o.geometry.index, m = inv.clone().multiply(o.matrixWorld), n = x ? x.count : p.count, at = (v, i) => v.fromBufferAttribute(p, x ? x.getX(i) : i).applyMatrix4(m); for (let i = 0; i < n; i += 3) { at(a, i); at(b, i + 1); at(c, i + 2); for (let s = 0; s <= 8; s++) for (let t = 0; t <= 8 - s; t++) { const u = s / 8, w = t / 8, q = 1 - u - w, X = a.x * q + b.x * u + c.x * w, Y = a.y * q + b.y * u + c.y * w, Z = -(a.z * q + b.z * u + c.z * w), g = Math.round((X - X0) / STEP), h = Math.round((Y - Y0) / STEP); if (g >= 0 && h >= 0 && g < NX && h < NY) raw[h * NX + g] = Math.max(raw[h * NX + g], Math.min(Z, Y > 0.38 ? 0.19 : 0.25)) } } } for (const k of o.children) if (!/_(head|arm[LR])$/.test(k.name) && !k.userData.cape) put(k) }
  put(torso); const wide = raw.map((_, i) => { let m = 0; const g = i % NX, h = (i / NX) | 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (g + x >= 0 && g + x < NX && h + y >= 0 && h + y < NY) m = Math.max(m, raw[(h + y) * NX + g + x]); return m }) // a little proud of every bump, so nothing shows between two threads
  maps.set(name, wide); return wide
}
export class Cape {
  constructor(model, rig) {
    this.rig = rig; this.collar = spawn(model); this.collar.userData.cape = true; rig.j.torso.add(this.collar); this.sheet = spawn(model.replace('k', 'kc')); this.sheet.updateMatrixWorld(true); this.skin = []
    this.sheet.traverse((m) => { if (!m.isMesh) return; const g = (m.geometry = m.geometry.clone().applyMatrix4(m.matrixWorld)), p = g.attributes.position, n = p.count, w = new Float32Array(n * 3), at = new Uint16Array(n); m.frustumCulled = false
      for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(1, -p.getY(i) / LONG)), u = Math.max(0, Math.min(1, (p.getX(i) / WIDE(v) + 1) / 2)), c = Math.min(C - 2, Math.floor(u * (C - 1))), r = Math.min(R - 2, Math.floor(v * (R - 1))); at[i] = r * C + c; w[i * 3] = u * (C - 1) - c; w[i * 3 + 1] = v * (R - 1) - r; w[i * 3 + 2] = -p.getZ(i) }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.skin.push({ g, w, at, n }) })
    this.sheet.traverse((o) => { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1) }); rig.root.add(this.sheet); this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.o = new Float32Array(N * 3); this.n = new Float32Array(N * 3); this.pins = NECK.map(() => new THREE.Vector3()); this.were = NECK.map(() => new THREE.Vector3()); this.wind = new THREE.Vector3(); this.fresh = true; this.at = new THREE.Vector3(); this.yaw = 0; this.t = 0; this.caps = LIMBS.map((l) => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), r: l[2] })); this.map = back(rig.name, rig.j.torso)
  }
  get visible() { return this.collar.visible }
  set visible(v) { this.collar.visible = this.sheet.visible = v }
  removeFromParent() { this.collar.removeFromParent(); this.sheet.removeFromParent(); for (const s of this.skin) s.g.dispose() }
  /** Everything here is measured from the figure's own feet, facing the way it faces; its running and turning reach the cloth as wind. */
  update(dt) {
    const { rig, p, v, o } = this, root = rig.root, j = rig.j; if (!this.visible || !(dt > 0)) return; root.updateMatrixWorld(true); I.copy(root.matrixWorld).invert(); T.copy(I).multiply(j.torso.matrixWorld); const e = T.elements, S = Math.hypot(e[4], e[5], e[6])
    this.pins.forEach((q, i) => { this.were[i].copy(q); q.copy(NECK[i]).applyMatrix4(T) }); LIMBS.forEach(([a, b, , l], i) => { const c = this.caps[i]; c.a.setFromMatrixPosition(M.copy(I).multiply(j[a].matrixWorld)); if (b) c.b.setFromMatrixPosition(M.copy(I).multiply(j[b].matrixWorld)); else c.b.set(0, -l, 0).applyMatrix4(M) })
    const y = root.rotation.y, spin = Math.atan2(Math.sin(y - this.yaw), Math.cos(y - this.yaw)); this.yaw = y; V.copy(root.position).sub(this.at); this.at.copy(root.position); if (V.length() > 1.5 || dt > 0.2 || Math.abs(spin) > 2.6) this.fresh = true
    V.divideScalar(dt).multiplyScalar(-1).applyAxisAngle(UP, -y).clampLength(0, 5.5); this.wind.lerp(V, Math.min(1, dt * 9))
    const f = Math.atan2(e[8], e[10]), bx = Math.sin(f), bz = Math.cos(f), hx = e[12], hy = e[13], hz = e[14]; OUT.copy(T); T.invert() // from here on T leads into the torso's own space
    if (this.fresh) { this.fresh = false; this.wind.set(0, 0, 0); this.pins.forEach((q, i) => this.were[i].copy(q)); for (let i = 0; i < N; i++) { const r = (i / C) | 0, c = i % C, q = this.pins[c], u = (c / (C - 1)) * 2 - 1, d = (r / (R - 1)) * LONG, k = Math.min(1, r / 3), s = 0.27 + 0.05 * (r / R); p[i * 3] = q.x * (1 - k) + (hx - bx * s + bz * u * 0.3) * k; p[i * 3 + 1] = q.y - d * 0.97; p[i * 3 + 2] = q.z * (1 - k) + (hz - bz * s - bx * u * 0.3) * k } v.fill(0); this.settle = 40 }
    else if (spin) { const a = -spin * 0.45, c = Math.cos(a), s = Math.sin(a); for (let i = C; i < N; i++) { const x = p[i * 3] - hx, z = p[i * 3 + 2] - hz; p[i * 3] = hx + x * c + z * s; p[i * 3 + 2] = hz - x * s + z * c } } // it swings round a moment after you do
    const steps = this.settle || Math.min(5, Math.ceil(Math.min(dt, 0.06) * 100)), h = this.settle ? 0.01 : Math.min(dt, 0.06) / steps, first = !!this.settle; this.settle = 0
    for (let q = 1; q <= steps; q++) {
      this.t += h; const wx = this.wind.x, wz = this.wind.z, run = Math.min(1, Math.hypot(wx, wz) / 4), drag = 1 - Math.exp(-1.15 * h), calm = Math.exp(-1.3 * h)
      for (let i = 0; i < N; i++) { const a = i * 3, c = i % C, r = (i / C) | 0, k = r / (R - 1); o[a] = p[a]; o[a + 1] = p[a + 1]; o[a + 2] = p[a + 2]; if (!r) { const g = first ? 1 : q / steps; p[a] = this.were[c].x + (this.pins[c].x - this.were[c].x) * g; p[a + 1] = this.were[c].y + (this.pins[c].y - this.were[c].y) * g; p[a + 2] = this.were[c].z + (this.pins[c].z - this.were[c].z) * g; continue }
        const w = Math.sin(this.t * (3.1 + run * 8) - k * 5.2 + c * 0.55) * (0.12 + run * 1.5) * k, side = Math.sin(this.t * 1.3 + k * 2) * 0.1 * k; v[a] = (v[a] + (wx + side * bz - w * bx - v[a]) * drag) * calm; v[a + 1] = (v[a + 1] - 8.5 * h) * calm; v[a + 2] = (v[a + 2] + (wz - side * bx - w * bz - v[a + 2]) * drag) * calm
        for (let d = 0; d < 3; d++) { v[a + d] = Math.max(-7, Math.min(7, v[a + d])); p[a + d] += v[a + d] * h } }
      for (let it = 0; it < 5; it++) {
        for (const [a, b, L, k] of LINKS) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = Math.hypot(x, y, z) || 1e-6; if (k < 0.5 && k !== 0.35 && d > L) continue; const wa = a < C ? 0 : 1, wb = b < C ? 0 : 1; if (!(wa + wb)) continue; const m = ((d - L * S) / d) * k / (wa + wb); p[A] += x * m * wa; p[A + 1] += y * m * wa; p[A + 2] += z * m * wa; p[B] -= x * m * wb; p[B + 1] -= y * m * wb; p[B + 2] -= z * m * wb }
        for (let i = C; i < N; i++) this.clear(i * 3, S, bx, bz, hx, hy, hz)
      }
      for (let i = C * 3; i < N * 3; i++) v[i] = (p[i] - o[i]) / h
    }
    this.lay()
  }
  /** Moves one thread out of the body, always towards the back. */
  clear(a, S, bx, bz, hx, hy, hz) {
    const p = this.p; for (const { a: A, b: B, r } of this.caps) { const x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, t = Math.max(0, Math.min(1, ((p[a] - A.x) * x + (p[a + 1] - A.y) * y + (p[a + 2] - A.z) * z) / (x * x + y * y + z * z || 1))); let dx = p[a] - A.x - x * t, dy = p[a + 1] - A.y - y * t, dz = p[a + 2] - A.z - z * t; const d = Math.hypot(dx, dy, dz), R = r * S; if (d >= R) continue
      const f = dx * bx + dz * bz; if (f > -0.02) { dx -= bx * (f + R * 0.6); dz -= bz * (f + R * 0.6) } const n = R / (Math.hypot(dx, dy, dz) || 1); p[a] = A.x + x * t + dx * n; p[a + 1] = A.y + y * t + dy * n; p[a + 2] = A.z + z * t + dz * n }
    V.set(p[a], p[a + 1], p[a + 2]).applyMatrix4(T)
    if (V.y > Y0) { const g = (V.x - X0) / STEP, h = Math.min(NY - 1.001, (V.y - Y0) / STEP); if (g > 0 && g < NX - 1.001 && h >= 0) { const i = Math.floor(g), k = Math.floor(h), u = g - i, w = h - k, m = this.map, n = k * NX + i, deep = (m[n] * (1 - u) + m[n + 1] * u) * (1 - w) + (m[n + NX] * (1 - u) + m[n + NX + 1] * u) * w, lim = -Math.max(V.y > 0.05 ? 0.02 : 0, deep) - SKIN; if (V.z > lim) { V.z = lim; Q.copy(V).applyMatrix4(OUT); p[a] = Q.x; p[a + 1] = Q.y; p[a + 2] = Q.z } } else if (V.z > -0.02) { V.z = -0.02; Q.copy(V).applyMatrix4(OUT); p[a] = Q.x; p[a + 1] = Q.y; p[a + 2] = Q.z } }
    if (p[a + 1] < hy) { const f = (p[a] - hx) * bx + (p[a + 2] - hz) * bz + 0.05 * S; if (f > 0) { p[a] -= bx * f; p[a + 2] -= bz * f } } if (p[a + 1] < 0.05) p[a + 1] = 0.05
  }
  /** Lays the feathers on the cloth. */
  lay() {
    const { p, n } = this; for (let i = 0; i < N; i++) { const r = (i / C) | 0, c = i % C, l = (c ? i - 1 : i) * 3, g = (c < C - 1 ? i + 1 : i) * 3, u = (r ? i - C : i) * 3, d = (r < R - 1 ? i + C : i) * 3, ax = p[g] - p[l], ay = p[g + 1] - p[l + 1], az = p[g + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, q = Math.hypot(x, y, z) || 1; n[i * 3] = x / q; n[i * 3 + 1] = y / q; n[i * 3 + 2] = z / q }
    for (const { g, w, at, n: count } of this.skin) { const out = g.attributes.position.array; for (let i = 0; i < count; i++) { const u = w[i * 3], v = w[i * 3 + 1], q = w[i * 3 + 2], a = at[i] * 3, b = a + 3, c = a + C * 3, d = c + 3, A = (1 - u) * (1 - v), B = u * (1 - v), D = (1 - u) * v, E = u * v; for (let k = 0; k < 3; k++) out[i * 3 + k] = p[a + k] * A + p[b + k] * B + p[c + k] * D + p[d + k] * E + (n[a + k] * A + n[b + k] * B + n[c + k] * D + n[d + k] * E) * q } g.attributes.position.needsUpdate = true }
  }
}
const UP = new THREE.Vector3(0, 1, 0)
