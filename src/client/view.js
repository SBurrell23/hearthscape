import { workshop } from './works.js'
import { Pet } from './pet.js'
import { veil } from './veil.js'
import { SPELL } from './strike.js'
import * as THREE from 'three'
import { spawn, partsOf, shared, sizeOf, has } from './assets.js'
import { terrainChunk, groundColor, CHUNK, LOOK } from './terrain.js'
import { waterChunk, waterLight } from './water.js'
import { shadeMap, Feet } from './ground.js'
import { Rig, arrow } from './rig.js'
import { warning, warn } from './warning.js'
import * as W from '../sim/world.js'
import { MOBS, NODES, GATHER, ITEMS, ZONES } from '../sim/data.js'
import { SEEN, SPIT, clock } from '../sim/game.js'
const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), QT = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), V2 = new THREE.Vector3(), SC = new THREE.Vector3()
const C = (h) => new THREE.Color(h), CELL = 16, TIP = ['', '#5a5e70', '#d08a4a', '#c8ccd8', '#3a3e48', '#8a9ab0', '#ffd04a', '#b8e8ff']
const turn = (o, want, k) => { o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * Math.min(1, k) }

/** The magic in a portal: a turning well of light, a halo, a pool of light on the step, and motes drawn into it. */
function portal() {
  const g = new THREE.Group(), u = { t: { value: 0 }, a: { value: C('#3a4cff') }, b: { value: C('#9ad8ff') }, k: { value: 1 } }, add = { transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }
  const vs = 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'
  const well = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.94), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: `uniform float t, k; uniform vec3 a, b; varying vec2 q;
    void main(){ float r = length(q), an = atan(q.y, q.x); if (r > 1.) discard; float tw = an + 3.4 * (1. - r) + t * .9;
      float s1 = pow(.5 + .5 * sin(tw * 3. + sin(r * 9. - t * 2.2) * .7), 2.2), s2 = pow(.5 + .5 * sin(tw * 5. - t * 1.7 + r * 11.), 5.), rim = smoothstep(.72, .98, r), core = exp(-r * r * 7.) * (.85 + .15 * sin(t * 3.1));
      vec3 c = mix(a * .3, a * .8, s1) + b * (s2 * .34 * (1. - r * .4) + rim * .32) + b * core * .4; gl_FragColor = vec4(c * .86, (1. - smoothstep(.95, 1., r)) * k * .94); }` })); well.position.y = 1.13; well.renderOrder = 1
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.3, 'rgba(255,255,255,.34)'); gr.addColorStop(0.65, 'rgba(255,255,255,.09)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const map = new THREE.CanvasTexture(c)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map, ...add, opacity: 0.6 })); halo.position.y = 1.2; halo.renderOrder = 3
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, ...add, opacity: 0.6 })); pool.position.set(0, 0.2, 0.5); pool.renderOrder = 2
  const n = 14, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const motes = new THREE.Points(geo, new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, map, vertexColors: true, ...add })); motes.frustumCulled = false; motes.renderOrder = 4
  const seed = Array.from({ length: n }, (_, i) => ({ a: i * 2.4, o: Math.random(), v: 0.16 + Math.random() * 0.2, r: 1.1 + Math.random() * 1.1, z: Math.random() * 2 - 0.7, y: Math.random() }))
  const light = new THREE.PointLight('#8ab4ff', 0, 9, 1.5); light.position.set(0, 1.3, 1.1); g.add(well, halo, pool, motes, light)
  return { g, light, tint(z) { u.a.value.set('#3a48ff').lerp(C(z), 0.22); u.b.value.set('#9ae0ff').lerp(C(z), 0.3); halo.material.color.set('#5a7cff').lerp(C(z), 0.25); pool.material.color.copy(halo.material.color); light.color.set('#7aa4ff').lerp(C(z), 0.2) }, update(t, dt, night, close) {
    const beat = 1 + 0.09 * Math.sin(t * 1.9) + 0.04 * Math.sin(t * 5.3); u.t.value = t * (1 + 0); halo.scale.setScalar((3.1 + close * 0.3) * beat); halo.material.opacity = (0.13 + 0.08 * night + close * 0.04) * beat; pool.material.opacity = (0.12 + 0.05 * night) * beat; light.intensity = (1.6 + 1.6 * night) * beat
    seed.forEach((m, i) => { const q = (t * m.v + m.o) % 1, r = m.r * (1 - q) ** 1.3 + 0.05, a = m.a + q * 5, f = Math.sin(q * Math.PI); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = 1.13 + Math.sin(a) * r * 1.05 * (0.4 + 0.6 * q) - (1 - q) * 0.55 * m.y; pos[i * 3 + 2] = m.z * (1 - q) + 0.05; const c = i % 3 ? u.b.value : light.color; col[i * 3] = (c.r + 0.15) * f; col[i * 3 + 1] = (c.g + 0.15) * f; col[i * 3 + 2] = (c.b + 0.15) * f }); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true
  } }
}

/** A plain sky, only ever seen through the hero's own eyes. */
function dome() {
  const u = { low: shared.uSky, top: { value: C('#4a7ab8') } }, m = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 low, top; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(.02, .7, h)), 1.); }' }))
  m.renderOrder = -10; m.frustumCulled = false; m.visible = false; return { m, top: u.top.value }
}

/** Everything in the 3D world. Reads the Game, never changes it. */
export class View {
  constructor(canvas, game) {
    this.game = game; const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); this.quality = 1
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12
    const s = (this.scene = new THREE.Scene()); s.background = shared.uMist.value; s.fog = new THREE.Fog('#000', 1, 2)
    this.cam = this.iso = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 260); this.eye = new THREE.PerspectiveCamera(68, 1, 0.08, 260); this.eye.rotation.order = 'YXZ'; this.fp = false; this.tilt = 0; this.looked = 9; this.sky = dome(); s.add(this.sky.m); shared.uFar.value = 0; this.zoom = this.zoomT = 8.2; this.yaw = Math.PI / 4 /* fixed: north is always up and to the right */; this.pitch = 0.64; this.focus = new THREE.Vector3(game.p.x, 0, game.p.z); this.shake = 0
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5); this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = 0.05; this.sun.shadow.bias = -0.0005; this.lamp = new THREE.PointLight('#ffd8a0', 0, 9, 1.6); s.add(this.hemi, this.sun, this.sun.target, this.lamp)
    this.look = { sun: C('#ffe6b8'), sky: C('#bfe8e0'), low: C('#5a6a4a'), shine: 3, fill: 1.4 }
    this.tex = new THREE.DataTexture(new Uint8Array(game.seen), SEEN, SEEN, THREE.RedFormat); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true; shared.uSeen.value = this.tex; shared.uFow.value = 1; shared.uSize.value = W.SIZE; this.shown = new Float32Array(game.seen)
    this.chunks = new Map(); this.pool = new Map(); this.mobs = new Map(); this.crit = new Map(); this.fish = new Map(); this.fx = []; this.index(); this.actors(); this.particles(); this.dirty = true
    this.resize(); View.off?.abort(); View.off = new AbortController(); addEventListener('resize', () => this.resize(), { signal: View.off.signal })
  }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * this.quality); this.renderer.setSize(w, h, false); this.aspect = w / h }

  /** How far round the hero the world is kept standing. */
  get reach() { return this.fp ? 62 : this.zoomT * Math.max(1.75, this.aspect * 1.08) }
  /** In and out of the hero's own eyes. */
  firstPerson(on = !this.fp) { this.fp = on; this.cam = on ? this.eye : this.iso; this.yaw = on ? this.game.p.dir + Math.PI : Math.PI / 4; this.tilt = -0.08; this.looked = 9; this.eyeY = null; this.sky.m.visible = on; shared.uFar.value = on ? 60 : 0; if (this.hero.j.head) this.hero.j.head.visible = !on; if (this.hero.cape) this.hero.cape.visible = !on; this.snap = this.dirty = true }
  /** Turn your head by this much. */
  turnHead(dx, dy) { this.yaw -= dx; this.tilt = Math.max(-1.2, Math.min(1.1, this.tilt - dy)); this.looked = 0 }
  seeing(dt, y, lean) {
    const p = this.game.p, A = this.game.act, e = this.eye; this.looked += dt; if (this.looked > 1 && ((p.moving && !this.game.steer) || (A?.o && !A.go))) { const w = p.dir + Math.PI; this.yaw += Math.atan2(Math.sin(w - this.yaw), Math.cos(w - this.yaw)) * Math.min(1, dt * 4) }
    this.eyeY = this.eyeY === null || Math.abs(y - this.eyeY) > 3 ? y : this.eyeY + (y - this.eyeY) * Math.min(1, dt * 12); const sh = this.shake > 0 ? (this.shake -= dt) * 0.12 : 0, r = () => (Math.random() - 0.5) * sh
    e.position.set(p.x - Math.sin(this.yaw) * 0.16 + r(), this.eyeY + 1.5 + r(), p.z - Math.cos(this.yaw) * 0.16); e.rotation.set(this.tilt, this.yaw, 0); e.aspect = this.aspect; e.fov = 68 * lean; e.updateProjectionMatrix(); e.updateMatrixWorld()
    if (this.hero.j.head) this.hero.j.head.visible = false; if (this.hero.cape) this.hero.cape.visible = false
    this.sky.m.position.copy(e.position); shared.uSky.value.copy(this.look.sky).lerp((this.skyN ??= C('#1c2448')), this.night * 0.88).convertLinearToSRGB(); this.sky.top.copy(this.look.sky).multiply((this.skyT ??= C('#7aa4e0'))).lerp((this.skyM ??= C('#070a1c')), this.night * 0.92).convertLinearToSRGB(); return e
  }

  // -- still things: bucketed by cell, drawn as instances -------------------------------------------------------------------
  index() {
    this.cells = new Map(); const put = (x, z, o) => { const k = ((z / CELL) | 0) * 64 + ((x / CELL) | 0); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(o) }
    for (const [m, l] of W.decor) { if (!has(m)) { console.error('no model ' + m); continue } for (const d of l) put(d.x, d.z, { m, x: d.x, y: W.height(d.x, d.z) - 0.03, z: d.z, s: d.s, rot: d.rot }) }
    for (const l of W.landmarks) put(l.x, l.z, { m: l.model, x: l.x, y: W.height(l.x, l.z), z: l.z, s: 1, rot: l.rot })
    for (const p of W.boxes) put(p.x, p.z, { m: 'box', box: p.id, x: p.x, y: W.height(p.x, p.z), z: p.z, s: 1.1, rot: p.rot })
    for (const n of this.game.nodes) { const K = NODES[n.type].kind; if (K === 'fish' || K === 'folk') continue; put(n.x, n.z, { m: n.type, node: n, K, x: n.x, y: W.height(n.x, n.z) - 0.02, z: n.z, s: n.scale, rot: n.rot }) }
    for (const g of W.GATES) if (g) put(g.x, g.z, { m: 'gate' + g.n, gate: g.n, x: g.x, y: W.height(g.x, g.z), z: g.z, s: 1.12, rot: g.dir ? 0 : Math.PI / 2 })
    for (const c of W.towns) if (c) for (const [k, p] of Object.entries(c.slots)) put(p.x, p.z, { m: `st_${k}${c.zone}`, slot: k, zone: c.zone, x: p.x, y: W.height(p.x, p.z), z: p.z, s: k === 'pets' ? 0.78 : 1, rot: p.rot })
    const f = W.CAMP0.slots.range; put(f.x, f.z, { m: 'st_range0', x: f.x, y: W.height(f.x, f.z), z: f.z, s: 1, rot: 0.4 }); shadeMap(this.cells)
  }
  modelOf(o) {
    const f = this.game.f
    if (o.node) return o.K === 'crit' ? 'sprout' + o.m.slice(-1) : !o.node.back ? o.m : (o.K === 'wood' ? 'stump' : ['ore', 'gem', 'flint'].includes(o.K) ? 'spent' : ['stall', 'ess'].includes(o.K) ? '' : 'sprout') + (o.K === 'flint' ? 1 : ['stall', 'ess'].includes(o.K) ? o.m : o.m.slice(-1))
    if (o.box) return f.boxes[o.box] ? 'boxx' : 'box'; if (o.gate) return o.m + (f.gates[o.gate] ? 'o' : '')
    if (o.slot) return o.m + (['hearth', 'portal'].includes(o.slot) && f.hearths[o.zone] ? 'o' : ''); return o.m
  }
  rebuild() {
    const R = this.reach + 9, fx = this.focus.x, fz = this.focus.z, by = new Map(); this.bx = fx; this.bz = fz; this.bR = R
    for (let j = Math.max(0, ((fz - R) / CELL) | 0); j <= Math.min(31, (fz + R) / CELL); j++) for (let i = Math.max(0, ((fx - R) / CELL) | 0); i <= Math.min(31, (fx + R) / CELL); i++) for (const o of this.cells.get(j * 64 + i) ?? []) { if (Math.hypot(o.x - fx, o.z - fz) > R + 4) continue; const m = this.modelOf(o); if (!m) continue; if (!by.has(m)) by.set(m, []); by.get(m).push(o) }
    for (const [m, p] of this.pool) if (!by.has(m)) for (const im of p.ims) im.count = 0, im.visible = false
    for (const [m, l] of by) {
      let p = this.pool.get(m)
      if (!p || p.cap < l.length) { if (p) for (const im of p.ims) { im.removeFromParent(); im.dispose() } const cap = Math.ceil(l.length * 1.5) + 4; p = { cap, ims: partsOf(m).map((q) => { const im = new THREE.InstancedMesh(q.geometry, q.material, cap); im.userData.local = q.local; im.castShadow = q.cast && !/^p\d_[468]/.test(m); im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im); return im }) }; this.pool.set(m, p) }
      for (const im of p.ims) { l.forEach((o, i) => { M4.compose(V.set(o.x, o.y, o.z), QT.setFromAxisAngle(UP, o.rot), SC.setScalar(o.s)); im.setMatrixAt(i, M5.multiplyMatrices(M4, im.userData.local)); if (!im.material.name.endsWith('lume')) im.setColorAt(i, (o.earth ??= groundColor(o.x, o.z))) }); if (im.instanceColor) im.instanceColor.needsUpdate = true; im.count = l.length; im.visible = true; im.instanceMatrix.needsUpdate = true }
    }
    this.dirty = false
  }
  stream() {
    const R = this.reach + 6, f = this.focus; let made = 0
    for (let j = Math.max(0, ((f.z - R) / CHUNK) | 0); j <= Math.min(15, (f.z + R) / CHUNK); j++) for (let i = Math.max(0, ((f.x - R) / CHUNK) | 0); i <= Math.min(15, (f.x + R) / CHUNK); i++) { const k = j * 16 + i; if (this.chunks.has(k) || (made > 0 && this.ready)) continue; made++; const g = new THREE.Group(); g.add(terrainChunk(i, j)); const w = waterChunk(i, j); if (w) g.add(w); this.scene.add(g); this.chunks.set(k, g) }
    for (const [k, g] of this.chunks) { const i = k % 16, j = (k / 16) | 0; g.visible = Math.abs((i + 0.5) * CHUNK - f.x) < R + CHUNK && Math.abs((j + 0.5) * CHUNK - f.z) < R + CHUNK; if (Math.abs(i * CHUNK - f.x) > 150 || Math.abs(j * CHUNK - f.z) > 150) { g.traverse((m) => m.geometry?.dispose()); g.removeFromParent(); this.chunks.delete(k) } }
    this.ready = true
  }

  // -- moving things -------------------------------------------------------------------------------------------------------------
  actors() {
    this.suit();
    this.npcs = W.npcs.map((n) => { const r = new Rig('np_' + n.id); r.root.position.set(n.x, W.height(n.x, n.z), n.z); r.root.rotation.y = n.dir; r.root.scale.setScalar(1.12); this.scene.add(r.root); return { n, r } })
    this.folk = W.walkers.map((n) => ({ n, x: n.x, z: n.z, tx: n.x, tz: n.z, wait: Math.random() * 6, r: null })); this.clerk = new Map(); this.shots = []
    this.stars = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial({ color: '#ffe04a', toneMapped: false })); m.position.set(Math.cos(i * 1.57) * 0.34, 0, Math.sin(i * 1.57) * 0.34); this.stars.add(m) } this.scene.add(this.stars)
    this.warm = new THREE.PointLight('#ffa24a', 0, 13, 1.4); this.scene.add(this.warm); this.emberT = 0; this.gate = portal(); this.scene.add(this.gate.g); this.works = workshop(this.scene); this.veil = veil(); this.warp = 0; this.open = 1
    this.grave = spawn('grave'); this.scene.add(this.grave); this.grave.visible = false
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.85, depthTest: false })); this.ring.visible = false; this.ring.renderOrder = 5; this.scene.add(this.ring)
    this.click = this.ring.clone(); this.click.material = this.ring.material.clone(); this.scene.add(this.click); this.clickT = 9
    this.marks = new Map(); this.pet = new Pet(this.scene); this.feet = new Feet(this.scene)
  }
  suit() { const g = this.game.p.gear, name = g.body ? ITEMS[g.body].model : 's0', dress = () => { this.hero.helm(g.helm ? ITEMS[g.helm].model : null); this.hero.cloak(g.cloak ? ITEMS[g.cloak].model : null) }; if (this.hero?.name === name) return dress(); const old = this.hero; this.hero = new Rig(name); this.scene.add(this.hero.root); dress(); if (old) { this.hero.root.position.copy(old.root.position); this.hero.root.rotation.copy(old.root.rotation); old.dispose() } }
  particles() {
    const n = 260, g = new THREE.BufferGeometry(); this.pp = new Float32Array(n * 3); this.pc = new Float32Array(n * 3); this.ps = Array.from({ length: n }, () => ({ x: (Math.random() - 0.5) * 44, y: Math.random() * 9, z: (Math.random() - 0.5) * 44, a: Math.random() * 6, v: 0.5 + Math.random() })); g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.pc, 3))
    const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 2, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32)
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); this.dust.frustumCulled = false; this.dust.renderOrder = 4; this.scene.add(this.dust)
  }
  drift(dt) {
    const Z = this.game.zone, k = LOOK[Z].fx, T = performance.now() / 1000, col = { pollen: ['#fff0b0', '#ffffff'], fireflies: ['#d8ff8a', '#a8d8ff'], gnats: ['#c8d86a', '#f0e8a0'], sand: ['#ffe8b8', '#f0c880'], embers: ['#ffb040', '#ff5a1a'], snow: ['#ffffff', '#e0f0ff'], leaves: ['#f0902a', '#d8482a'] }[k]; this.pcs ??= {}; const [a, b] = (this.pcs[k] ??= col.map(C)), fade = { pollen: 0.35, sand: 0.3, gnats: 0.5 }[k] ?? 0.85, night = 0.55 + 0.45 * this.night
    this.ps.forEach((p, i) => {
      const f = { snow: [-0.6, -1.7], embers: [0.3, 1.2], leaves: [-0.8, -0.8], fireflies: [0.1, 0.05], pollen: [0.25, 0.05], gnats: [0, 0], sand: [3.2, 0] }[k]; p.x += (f[0] + Math.sin(T * 0.7 + p.a) * 0.4) * dt * p.v; p.y += (f[1] + Math.sin(T + p.a * 3) * 0.2) * dt * p.v; p.z += Math.cos(T * 0.6 + p.a) * 0.4 * dt; if (p.y < 0) p.y += 9; if (p.y > 9) p.y -= 9
      let x = p.x - this.focus.x, z = p.z - this.focus.z; x = ((((x + 22) % 44) + 44) % 44) - 22; z = ((((z + 22) % 44) + 44) % 44) - 22; this.pp[i * 3] = this.focus.x + x; this.pp[i * 3 + 1] = this.focus.y + p.y; this.pp[i * 3 + 2] = this.focus.z + z; const c = i % 2 ? a : b, tw = ['snow', 'leaves', 'sand'].includes(k) ? 1 : 0.5 + 0.5 * Math.sin(T * 2 + p.a * 5); this.pc[i * 3] = c.r * tw; this.pc[i * 3 + 1] = c.g * tw; this.pc[i * 3 + 2] = c.b * tw
    }); this.dust.material.opacity = fade * Math.max(night, ['snow', 'embers', 'leaves', 'fireflies'].includes(k) ? 0.9 : 0); this.dust.geometry.attributes.position.needsUpdate = this.dust.geometry.attributes.color.needsUpdate = true
  }
  burst(x, y, z, color, n = 9, power = 2.4) { this.chip ??= new THREE.TetrahedronGeometry(0.09); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.chip, (this.cm ??= {})[color] ??= new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); const a = Math.random() * 6.3; this.scene.add(m); this.fx.push({ m, t: 0, life: 0.55 + Math.random() * 0.3, v: new THREE.Vector3(Math.cos(a) * power * Math.random(), 1.5 + Math.random() * power, Math.sin(a) * power * Math.random()) }) } }

  frame(dt) {
    const G = this.game, p = G.p, T = performance.now() / 1000, A = G.act; shared.uTime.value = T
    const y = W.height(p.x, p.z); this.focus.lerp(V.set(p.x, y + 0.6, p.z), this.snap ? 1 : Math.min(1, dt * 7)); this.snap = false
    this.zoom += (this.zoomT - this.zoom) * Math.min(1, dt * 8); const lean = this.warping(dt), z = this.zoom * lean; let c = this.iso; if (this.fp) c = this.seeing(dt, y, lean); else { Object.assign(c, { left: -z * this.aspect, right: z * this.aspect, top: z, bottom: -z }); const D = 90, sh = this.shake > 0 ? (this.shake -= dt) * 0.8 : 0; c.position.set(this.focus.x + Math.sin(this.yaw) * Math.cos(this.pitch) * D, this.focus.y + Math.sin(this.pitch) * D, this.focus.z + Math.cos(this.yaw) * Math.cos(this.pitch) * D); c.lookAt(this.focus); c.position.x += (Math.random() - 0.5) * sh; c.position.y += (Math.random() - 0.5) * sh; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    this.stream(); if (this.dirty || Math.hypot(this.focus.x - this.bx, this.focus.z - this.bz) > 6 || this.bR < this.reach + 8) this.rebuild()
    this.fog(dt); this.light(dt)
    // the pilot
    const h = this.hero, R = h.root; R.position.set(p.x, y, p.z); const da = Math.atan2(Math.sin(p.dir - R.rotation.y), Math.cos(p.dir - R.rotation.y)); R.rotation.y = this.fp ? this.yaw + Math.PI : R.rotation.y + da * Math.min(1, dt * 14)
    let mode = 'idle', tool = G.weapon?.id ?? null
    if (A && !A.go) { mode = { gather: () => GATHER[NODES[A.o.type].kind].anim, fight: () => 'fight', study: () => 'scan', beam: () => 'beam', craft: () => 'craft' }[A.kind]?.() ?? 'idle'; if (A.kind === 'gather') { const s = GATHER[NODES[A.o.type].kind].tool; tool = s ? p.gear[s] ?? null : null } else if (A.kind === 'craft' || A.kind === 'study') tool = null }
    if (G.foe && !p.moving && mode === 'idle' && G.mobById.get(G.foe)?.aggro) mode = 'fight'; if (G.lock) { mode = 'steal'; tool = null } if (G.stunned) { mode = 'stun'; tool = null }
    if (this.pet.update(dt, p, p.gear.pet ?? null, G.speed, this.yaw)) this.burst(this.pet.x, W.height(this.pet.x, this.pet.z) + 0.4, this.pet.z, '#ffe8b0', 8, 1.6)
    this.stars.visible = G.stunned; if (G.stunned) { this.stars.position.set(p.x, y + 1.95, p.z); this.stars.rotation.y = T * 4 }
    const bite = G.eating; h.food(bite === null ? null : G.ate, bite); h.hold(tool); h.update(dt, { eat: bite, sip: bite !== null && ITEMS[G.ate].kind === 'potion', moving: p.moving, turn: da, gap: mode === 'chop' ? Math.hypot(A.o.x - p.x, A.o.z - p.z) : 0, mode, t: A && !A.go ? A.t / G.cycle : 0, style: p.style })
    shared.uHero.value.set(p.x, y + 0.9, p.z).applyMatrix4(c.matrixWorldInverse); if (this.fp) shared.uHero.value.x = 1e5; this.lamp.position.set(p.x, y + 2.4, p.z)
    const near = (o, r = this.bR ?? 40) => Math.hypot(o.x - p.x, o.z - p.z) < r && G.isSeen(o.x, o.z)
    for (const q of this.npcs) { q.r.root.visible = near(q.n); if (q.r.root.visible) { const d = Math.hypot(q.n.x - p.x, q.n.z - p.z); turn(q.r.root, d < 5 ? Math.atan2(p.x - q.n.x, p.z - q.n.z) : q.n.dir, dt * 4); q.r.update(dt, {}) } }
    this.stroll(dt, near); this.fires(dt); this.gateway(dt); this.works(T, W.towns.find((t) => t && Math.hypot(t.x - p.x, t.z - p.z) < 36 && G.isSeen(t.x, t.z)), W.height, this.night)
    for (const m of G.mobs) {
      let q = this.mobs.get(m.id); const show = near(m) && (!m.dead || q?.dying)
      if (!show) { if (q) { q.r.dispose(); this.mobs.delete(m.id) } continue }
      if (!q) { q = { r: new Rig(m.type), x: m.x, z: m.z }; q.r.root.position.set(m.x, W.height(m.x, m.z), m.z); q.r.root.rotation.y = m.dir; this.scene.add(q.r.root); this.mobs.set(m.id, q) }
      const o = q.r.root; o.position.x += (m.x - o.position.x) * Math.min(1, dt * 12); o.position.z += (m.z - o.position.z) * Math.min(1, dt * 12); o.position.y = W.height(o.position.x, o.position.z); o.rotation.y += Math.atan2(Math.sin(m.dir - o.rotation.y), Math.cos(m.dir - o.rotation.y)) * Math.min(1, dt * 8)
      if (q.dying) { q.dying += dt; o.rotation.z = Math.min(1.5, q.dying * 4); o.position.y -= Math.max(0, q.dying - 0.7) * 1.3; if (q.dying > 1.7) { q.r.dispose(); this.mobs.delete(m.id) } } else q.r.update(dt, { moving: m.moving, speed: 0.8, wind: m.wind && m.aggro, mode: m.aggro ? 'fight' : 'idle', t: m.aggro ? Math.max(0, 1 - m.hit / MOBS[m.type].rate) : 0 })
    }
    for (const n of G.nodes) { const K = n.type.slice(0, 4), fishy = K === 'fish'; if (K === 'folk') { this.mark(n, dt, near(n)); continue } if (!fishy && K !== 'crit') continue; const map = fishy ? this.fish : this.crit; let q = map.get(n.id); const show = near(n) && !n.back; if (!show) { if (q) { if (fishy) q.removeFromParent(); else q.dispose(); map.delete(n.id) } continue } // three's own dispose() leaves a group in the scene
      const t = T + n.rot * 3
      if (fishy) { if (!q) { q = new THREE.Group(); q.add(spawn('i_fish' + n.type.slice(4)), this.ripple(), this.ripple()); this.scene.add(q); map.set(n.id, q); q.rotation.y = n.way; q.scale.setScalar(Math.max(0.6, Math.min(1, n.room / 1.25))) } q.position.set(n.x, W.WATER, n.z); const j = (t * 0.45) % 1.6, up = j < 0.5 ? Math.sin((j / 0.5) * Math.PI) : -0.6; q.children[0].position.set(Math.cos(t * 0.3) * 0.5 + (j - 0.25) * 1.2, up * 0.9 - 0.3, Math.sin(t * 0.3) * 0.5); q.children[0].rotation.z = 0.9 - j * 3.4; q.children[0].visible = j < 0.5; for (const i of [1, 2]) { const k = (t * 0.6 + i * 0.5) % 1; q.children[i].scale.setScalar(0.3 + k * 1.3); q.children[i].material.opacity = (1 - k) * 0.7 } } else { if (!q) { q = new Rig(n.type); this.scene.add(q.root); map.set(n.id, q) } const l = n.live ?? { x: n.x, z: n.z, dir: n.rot, run: 0 }; q.root.position.set(l.x, W.height(l.x, l.z) + Math.abs(Math.sin(l.run * 3.4)) * 0.2, l.z); turn(q.root, l.dir, dt * 14); q.update(dt, { moving: !!l.moving }) } }
    const gr = G.f.grave; this.grave.visible = !!gr; if (gr) this.grave.position.set(gr.x, W.height(gr.x, gr.z), gr.z)
    this.telegraphs(dt); this.drift(dt); this.stand()
    for (const f of this.fx) { f.t += dt; f.v.y -= 9 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 9; f.m.scale.setScalar(Math.max(0.01, 1 - f.t / f.life)); if (f.t > f.life) f.m.removeFromParent() } this.fx = this.fx.filter((f) => f.t <= f.life)
    this.clickT += dt; this.click.visible = this.clickT < 0.45; this.click.scale.setScalar(1.3 - this.clickT * 2); this.click.material.opacity = 1 - this.clickT * 2.2
    this.flight(dt); if (this.dawn) this.dawning(dt); this.renderer.render(this.scene, c); this.veil.draw(this.renderer, T, this.aspect, this.warp, this.open < 1 ? Math.max(0.0001, this.open) ** 1.6 : 0)
  }
  /** A soft shade under everyone who is up and about. */
  stand() {
    const F = this.feet, put = (o, w) => { if (o?.visible && o.parent) F.add(o.position.x, o.position.z, w * o.scale.x) }; F.start(); if (!this.fp) put(this.hero.root, 1.15); for (const q of this.npcs) put(q.r.root, 1.1); for (const f of this.folk) put(f.r?.root, 1.1)
    for (const m of this.game.mobs) { const q = this.mobs.get(m.id); if (q && !q.dying) put(q.r.root, (q.wide ??= Math.min(4.5, Math.max(0.9, Math.max(...[0, 2].map((i) => sizeOf(m.type)[i])) * 1.15)))) } for (const q of this.crit.values()) put(q.root, 0.7); if (this.game.p.gear.pet) F.add(this.pet.x, this.pet.z, 0.7); F.end()
  }
  ripple() { this.rg ??= new THREE.RingGeometry(0.42, 0.5, 20).rotateX(-Math.PI / 2); const m = new THREE.Mesh(this.rg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.position.y = 0.05; m.renderOrder = 2; return m }
  telegraphs() {
    for (const [k, g] of this.marks) if (!this.game.marks.includes(k)) { this.scene.remove(g); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); this.marks.delete(k) }
    for (const k of this.game.marks) { let g = this.marks.get(k); if (!g) { this.marks.set(k, (g = warning(k))); this.scene.add(g) } warn(g, k) }
  }
  fog(dt) { const s = this.game.seen, o = this.shown, d = this.tex.image.data; if (!this.game.seenDirty && !this.fading) return; this.fading = false; this.game.seenDirty = false; const k = Math.min(1, dt * 5); for (let i = 0; i < s.length; i++) if (o[i] < s[i]) { o[i] = Math.min(s[i], o[i] + (s[i] - o[i]) * k + 1); d[i] = o[i]; if (o[i] < s[i]) this.fading = true } this.tex.needsUpdate = true }
  light(dt) {
    const L = LOOK[this.game.zone], l = this.look, k = Math.min(1, dt * 1.2), { at: day, night: n } = clock(this.game.time); this.night = n
    l.sun.lerp((L.cs ??= C(L.sun)), k); l.sky.lerp((L.ck ??= C(L.sky)), k); l.low.lerp((L.cl ??= C(L.low)), k); l.shine += (L.shine - l.shine) * k; l.fill += (L.fill - l.fill) * k
    this.sun.color.copy(l.sun).lerp((this.moon ??= C('#8a9cff')), n * 0.8); this.sun.intensity = l.shine * (1 - 0.55 * n); this.hemi.color.copy(l.sky).lerp((this.nsky ??= C('#7a86dc')), n * 0.75); this.hemi.groundColor.copy(l.low); this.hemi.intensity = l.fill * (1 - 0.12 * n); this.lamp.intensity = 14 * n;
    const f = this.focus, a = 0.6 + day * 0.5, S = this.sun, R = this.fp ? 32 : this.zoom * Math.max(1.6, this.aspect * 1.05) + 4, st = (R * 2) / 2048; V2.set(-Math.sin(a) * 0.75, 0.95, Math.cos(a) * 0.6).normalize(); S.target.position.set(Math.round(f.x / st) * st, f.y, Math.round(f.z / st) * st); S.position.copy(S.target.position).addScaledVector(V2, 70); waterLight(1 - 0.45 * n, V2, S.color, this.hemi.color); Object.assign(S.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 150 }); S.shadow.camera.updateProjectionMatrix()
  }
  /** Stepping through a portal: it closes over the screen, holds while the new land is put in place, then opens. Returns how far to lean in. */
  warping(dt) {
    const A = this.game.act; if (A?.kind === 'beam') { const k = Math.max(0, Math.min(1, (A.t - A.secs + 0.5) / 0.46)); if (k > 0 && !this.warp) this.veil.tint(ZONES[A.to].color); this.warp = k * k * (3 - 2 * k); this.open = 1; this.held = 0 }
    else if (this.held > 0) { this.warp = 1; this.held -= Math.min(dt, 0.04); this.open = 0 } else if (this.open < 1) { this.open = Math.min(1, this.open + Math.min(dt, 0.05) / 0.6); if (this.open >= 1) this.warp = 0 } else this.warp = Math.max(0, this.warp - dt * 5)
    const on = this.warp > 0.05 && this.open < 0.45 || this.warp > 0.05 && A?.kind === 'beam'; if (on !== this.hid) { this.hid = on; document.body.classList.toggle('warp', on) }
    return A?.kind === 'beam' ? 1 - 0.45 * this.warp : this.open < 1 ? 1.22 - 0.22 * this.open : 1
  }
  arrive() { this.warp = 1; this.open = 0; this.held = 0.16 }
  /** An arrow or a spell on its way to a creature. */
  shoot(id, style, tier) {
    const m = this.game.mobById.get(id), p = this.game.p; if (!m) return; const g = style === 'ranging' ? arrow(TIP[tier] || '#c8ccd8') : new THREE.Group(), col = SPELL[tier] || '#fff'
    if (style === 'magic') { const M = (k, o) => new THREE.MeshBasicMaterial({ color: k, transparent: true, opacity: o, toneMapped: false, depthWrite: false }); this.og ??= new THREE.IcosahedronGeometry(0.16, 1); const a = new THREE.Mesh(this.og, M('#fff', 1)), b = new THREE.Mesh(this.og, M(col, 0.5)); b.scale.setScalar(1.9); const c = new THREE.Mesh((this.tg ??= new THREE.ConeGeometry(0.17, 1.1, 7, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.55)), M(col, 0.4)); g.add(a, b, c) }
    const f = p.dir, from = new THREE.Vector3(p.x + Math.sin(f) * 0.6, W.height(p.x, p.z) + 1.25, p.z + Math.cos(f) * 0.6); g.position.copy(from); this.scene.add(g); g.visible = style !== 'magic'; this.shots.push({ g, from, m, t: 0, wait: style === 'magic' ? 0.08 : 0, col: style === 'magic' ? col : null, h: MOBS[m.type].h * 0.55 })
  }
  /** A gob of acid from a creature's mouth, over in an arc onto the hero wherever they have got to. */
  spit(id) {
    const o = this.mobs.get(id)?.r.root, p = this.game.p; if (!o) return; const a = Math.atan2(p.x - o.position.x, p.z - o.position.z), M = (k, o) => new THREE.MeshBasicMaterial({ color: k, transparent: true, opacity: o, toneMapped: false, depthWrite: false }); this.ag ??= [new THREE.IcosahedronGeometry(0.17, 1), M('#e8ff9a', 1), M('#7ae02a', 0.6)]
    const g = new THREE.Group(), core = new THREE.Mesh(this.ag[0], this.ag[1]), skin = new THREE.Mesh(this.ag[0], this.ag[2]); skin.scale.setScalar(1.7); g.add(core, skin); const from = new THREE.Vector3(o.position.x + Math.sin(a) * 1.3, o.position.y + 2.2, o.position.z + Math.cos(a) * 1.3); g.position.copy(from); this.scene.add(g); (this.gobs ??= []).push({ g, from, t: 0 })
  }
  flight(dt) {
    const p = this.game.p; for (const s of this.gobs ?? []) { s.t = Math.min(1, s.t + dt / SPIT); V.set(p.x, W.height(p.x, p.z) + 1, p.z); s.g.position.lerpVectors(s.from, V, s.t); s.g.position.y += Math.sin(s.t * Math.PI) * 0.7; s.g.scale.set(1, 1 + 0.25 * Math.sin(s.t * 22), 1); if (Math.random() < dt * 40) this.burst(s.g.position.x, s.g.position.y, s.g.position.z, '#a8f04a', 1, 0.6); if (s.t >= 1) { s.g.removeFromParent(); this.burst(V.x, V.y, V.z, '#a8f04a', 9, 2.4) } } if (this.gobs) this.gobs = this.gobs.filter((s) => s.t < 1)
    for (const s of this.shots) { if (s.wait > 0) { s.wait -= dt; if (s.wait > 0) continue; s.g.visible = true; this.hero.tip(s.from) } s.t += dt / 0.17; const k = Math.min(1, s.t); V.set(s.m.x, W.height(s.m.x, s.m.z) + s.h, s.m.z); s.g.lookAt(V); s.g.position.lerpVectors(s.from, V, k); if (s.col) { s.g.children[1].scale.setScalar(1.7 + Math.sin(s.t * 20) * 0.4); this.burst(s.g.position.x, s.g.position.y, s.g.position.z, s.col, 1, 0.8) } if (k >= 1) { s.g.removeFromParent(); s.done = true; if (s.col) this.burst(V.x, V.y, V.z, s.col, 10, 3) } }
    this.shots = this.shots.filter((s) => !s.done)
  }

  // -- town life ----------------------------------------------------------------------------------------------------------------------
  /** Can someone walk straight there without going through the hearth, a workplace, a wall or another person? */
  clear(T, x, z, u, v) {
    const L = Math.hypot(u - x, v - z), n = Math.max(1, Math.ceil(L / 0.4)), S = Object.entries(T.slots); for (let i = 1; i <= n; i++) { const a = x + ((u - x) * i) / n, b = z + ((v - z) * i) / n; if (W.isBlocked(a, b) || W.hidden(a, b) || S.some(([k, s]) => { const d = Math.hypot(s.x - a, s.z - b); return d < (k === 'hearth' ? 2 : 1.3) && d < Math.hypot(s.x - x, s.z - z) }) || W.npcs.some((q) => q.zone === T.zone && Math.hypot(q.x - a, q.z - b) < 0.8 && Math.hypot(q.x - a, q.z - b) < Math.hypot(q.x - x, q.z - z))) return false } return true
  }
  /** Townsfolk wander between spots in the square, stop for a while, and face you when you are close. */
  stroll(dt, near) {
    const p = this.game.p
    for (const f of this.folk) {
      const show = near(f); if (!show) { if (f.r) { f.r.dispose(); f.r = null } continue } if (!f.r) { f.r = new Rig(f.n.model); f.r.root.position.set(f.x, 0, f.z); this.scene.add(f.r.root) }
      const d = Math.hypot(f.x - p.x, f.z - p.z), T = W.towns[f.n.zone]; let moving = false; f.say = Math.max(0, (f.say ?? 0) - dt)
      if (d < 1.7 || f.say > 0) turn(f.r.root, Math.atan2(p.x - f.x, p.z - f.z), dt * 6)
      else if ((f.wait -= dt) <= 0) {
        const L = Math.hypot(f.tx - f.x, f.tz - f.z), s = 1.25 * dt
        if (L < 0.1) { f.wait = 2 + Math.random() * 7; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = 3 + Math.random() * 9, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; if (this.clear(T, f.x, f.z, x, z)) { f.tx = x; f.tz = z; break } } }
        else { const nx = f.x + ((f.tx - f.x) / L) * s, nz = f.z + ((f.tz - f.z) / L) * s; if (!this.clear(T, f.x, f.z, nx, nz)) { f.tx = f.x; f.tz = f.z } else { f.x = nx; f.z = nz; moving = true; turn(f.r.root, Math.atan2(f.tx - f.x, f.tz - f.z), dt * 8) } }
      }
      f.r.root.position.set(f.x, W.height(f.x, f.z), f.z); f.r.update(dt, { moving, speed: 0.55 })
    }
  }
  /** The King's men you can rob: they pace about and look the other way. Once their pockets are empty they keep turning round to check. */
  mark(n, dt, show) {
    let q = this.clerk.get(n.id); if (!show) { if (q) { q.dispose(); this.clerk.delete(n.id) } return } if (!q) { q = new Rig(n.type); q.root.position.set(n.x, W.height(n.x, n.z), n.z); q.root.rotation.y = n.rot; this.scene.add(q.root); this.clerk.set(n.id, q) }
    const a = this.game.act, p = this.game.p, robbed = a?.o === n && !a.go; if (q.angry > 0) { q.angry -= dt; turn(q.root, Math.atan2(p.x - n.x, p.z - n.z), dt * 12) } else if (robbed) turn(q.root, Math.atan2(n.x - p.x, n.z - p.z), dt * 5); else if (n.back && Math.hypot(p.x - n.x, p.z - n.z) < 6) turn(q.root, Math.atan2(p.x - n.x, p.z - n.z), dt * 4); else turn(q.root, n.rot + Math.sin(performance.now() / (n.back ? 900 : 4000) + n.rot * 3) * 1.2, dt * 2); q.update(dt, { mode: q.angry > 0 ? 'fight' : 'idle', t: 0.6 })
  }
  /** The light inside the nearest woken portal. */
  gateway(dt) {
    const p = this.game.p, F = this.game.f, P = this.gate; let b = null, bd = 34; for (const t of W.towns) if (t && F.hearths[t.zone] && this.game.isSeen(t.slots.portal.x, t.slots.portal.z)) { const s = t.slots.portal, d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; b = t } }
    P.k = Math.min(1, (P.k ?? 1) + dt * 0.6); P.g.visible = !!b; if (!b) { P.light.intensity = 0; return } const s = b.slots.portal; if (P.zone !== b.zone) { P.zone = b.zone; P.tint(ZONES[b.zone].color) } P.g.position.set(s.x, W.height(s.x, s.z), s.z); P.g.rotation.y = s.rot
    P.update(performance.now() / 1000, dt, this.night, Math.max(0, 1 - bd / 5))
  }
  /** Firelight and sparks from whichever fire is nearest. */
  fires(dt) {
    const p = this.game.p, F = this.game.f; let b = W.CAMP0, bd = Math.hypot(b.x - p.x, b.z - p.z); for (const t of W.towns) if (t && F.hearths[t.zone]) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < bd) { bd = d; b = t } }
    this.warm.visible = bd < 40; if (bd > 40) return; const y = W.height(b.x, b.z); this.warm.position.set(b.x, y + 1.6, b.z); this.warm.intensity = (10 + 22 * this.night) * (0.9 + 0.1 * Math.sin(performance.now() / 90) * Math.sin(performance.now() / 53))
    if (bd < 22 && (this.emberT -= dt) < 0) { this.emberT = 0.14; const c = ['#ffd860', '#ff9a3a', '#ff6a2a'][(Math.random() * 3) | 0]; this.burst(b.x + (Math.random() - 0.5) * 0.7, y + 0.9, b.z + (Math.random() - 0.5) * 0.7, c, 1, 1.5) }
  }

  // -- the seven fires go home ---------------------------------------------------------------------------------------------------------------
  release(done) { const h = W.towns[1].slots.hearth; this.dawn = { t: 0, done, x: h.x, z: h.z, y: W.height(h.x, h.z), l: [1, 2, 3, 4, 5, 6, 7].map((z) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), new THREE.MeshBasicMaterial({ color: ZONES[z].color, toneMapped: false })); this.scene.add(m); return m }) }; this.zoomT = 11 }
  dawning(dt) {
    const D = this.dawn; D.t += dt; const u = Math.max(0, D.t - 0.6); this.shake = D.t < 1.2 ? 0.3 : 0
    D.l.forEach((m, i) => { const a = i * 0.898 + u * 1.9, r = Math.min(3.2, u * 1.4) + Math.max(0, u - 4.4) ** 2 * 5, y = D.y + 1 + Math.min(2.6, u * 0.9) + Math.max(0, u - 4) ** 2 * 1.6; m.position.set(D.x + Math.cos(a) * r, y + Math.sin(u * 3 + i) * 0.2, D.z + Math.sin(a) * r); m.scale.setScalar(Math.min(1, u) * (1 + Math.sin(u * 9 + i) * 0.12)); if (Math.random() < 0.6) this.burst(m.position.x, m.position.y, m.position.z, ZONES[i + 1].color, 1, 1) })
    if (D.t > 8 && D.done) { D.done(); D.done = null; for (const m of D.l) m.removeFromParent(); this.dawn = null }
  }

  // -- between screen and world ------------------------------------------------------------------------------------------------------------
  at(x, y, z) { V.set(x, y, z); if (this.fp) { V.applyMatrix4(this.eye.matrixWorldInverse); if (V.z > -0.1) return [-9999, -9999]; V.applyMatrix4(this.eye.projectionMatrix) } else V.project(this.cam); return [((V.x + 1) / 2) * innerWidth, ((1 - V.y) / 2) * innerHeight] }
  /** The same, but through the hero's eyes whatever belongs over the hero floats in the middle of the screen. */
  project(x, y, z) { const p = this.game.p; if (this.fp && Math.hypot(x - p.x, z - p.z) < 0.05) return [innerWidth / 2, innerHeight * (0.6 - (y - W.height(p.x, p.z)) * 0.12)]; return this.at(x, y, z) }
  ground(mx, my) {
    if (this.fp) { const e = this.eye.position, d = V.set((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2, 0.5).unproject(this.eye).sub(e).normalize(), l = Math.hypot(d.x, d.z) || 1; for (let t = 0.4; t < 40; t += 0.15) if (e.y + d.y * t <= Math.max(W.WATER, W.height(e.x + d.x * t, e.z + d.z * t))) return [e.x + d.x * t, e.z + d.z * t]; return [e.x + (d.x / l) * 12, e.z + (d.z / l) * 12] }
    const a = V.set((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2, -1).unproject(this.cam).clone(), d = this.cam.getWorldDirection(V2); let t = (a.y - 9) / -d.y, x = 0, z = 0; for (let i = 0; i < 260; i++) { x = a.x + d.x * t; z = a.z + d.z * t; if (a.y + d.y * t <= Math.max(W.WATER, W.height(x, z))) break; t += 0.12 } return [x, z]
  }
  /** What the pointer is on: { kind, id, o, name } or null. */
  pick(mx, my) {
    const G = this.game, f = this.focus, R = this.bR ?? 30, E = this.eye, wide = innerHeight / (2 * Math.tan((E.fov * Math.PI) / 360)); let px = innerHeight / (2 * this.zoom), far = 0; const up = this.fp ? 1 : Math.cos(this.pitch); let best = null, bs = 1e9
    const test = (kind, id, o, r, h, bias = 0, x = o.x, z = o.z) => { if (Math.abs(x - f.x) > R || Math.abs(z - f.z) > R || !G.isSeen(x, z)) return; const y = Math.max(W.height(x, z), W.WATER), [ax, ay] = this.at(x, y, z); if (this.fp) { if (ax === -9999) return; far = Math.hypot(x - E.position.x, z - E.position.z); if (far > 34) return; px = wide / Math.max(0.6, far) } const by = ay - h * up * px, cy = Math.max(by, Math.min(ay, my)), d = Math.hypot(mx - ax, my - cy) - r * px; if (d > 3) return; const s = d * 0.6 - (this.fp ? -far * 4 : ay * 0.02) - bias; if (s < bs) { bs = s; best = { kind, id, o } } }
    for (const m of G.mobs) if (!m.dead) { const M = MOBS[m.type]; test('fight', m.id, m, M.r + 0.1, M.h, 40) }
    for (const n of W.npcs) test('talk', n.id, n, 0.5, 1.6, 40); for (const f of this.folk) if (f.r) test('chat', f.n.id, f, 0.4, 1.4, 12)
    for (const n of G.nodes) if (!n.back || NODES[n.type].skill === 'thieving') { const K = NODES[n.type].kind; test('gather', n.id, n, K === 'wood' ? 0.55 : K === 'fish' ? 0.75 : K === 'stall' ? 0.8 : 0.55, K === 'wood' ? 2.6 : K === 'folk' ? 1.6 : K === 'ess' ? 1.2 : 0.8, K === 'folk' ? 30 : 10, n.live?.x ?? n.x, n.live?.z ?? n.z) }
    for (const l of W.landmarks) if (l.study && !G.f.studied[l.id]) { const s = sizeOf(l.model); test('study', l.id, l, Math.min(2.4, s[0] * 0.42), Math.min(6, s[1]), 0) }
    for (const p of W.boxes) if (!G.f.boxes[p.id]) test('box', p.id, p, 0.55, 0.7, 20); if (G.f.grave) test('grave', 'grave', G.f.grave, 0.5, 1, 30)
    for (const g of W.GATES) if (g && !G.f.gates[g.n]) for (let i = -4; i <= 4; i++) test('gate', g.n, g, 0.8, 2.2, 5, g.x + (g.dir ? i : 0), g.z + (g.dir ? 0 : i))
    for (const c of W.towns) if (c) for (const [k, p] of Object.entries(c.slots)) test('station', `${c.zone}:${k}`, p, k === 'hearth' || k === 'portal' ? 1.15 : 0.9, k === 'portal' ? 2.4 : 1.3, 15); test('station', '0:range', W.CAMP0.slots.range, 0.8, 1, 15)
    return best
  }
}
