// What moves at the places you work: fire in the forge and the oven, a hot bar on the anvil, and runes turning over the altar.
import * as THREE from 'three'
import { ZONES } from '../sim/data.js'
const glow = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), HOT = ['#ff5a1e', '#ff8a2a', '#ffb43c', '#ffe27a']
const noise = (t, s) => Math.sin(t * 7.3 + s * 5.1) * 0.5 + Math.sin(t * 12.7 + s * 9.7) * 0.3 + Math.sin(t * 21.1 + s * 3.3) * 0.2

/** A small faceted fire, `n` tongues over a bed `w` wide. */
function fire(n, w, h) {
  const g = new THREE.Group(), geo = new THREE.ConeGeometry(0.5, 1, 5).translate(0, 0.5, 0), l = []
  for (let i = 0; i < n; i++) { const a = i * 2.4, r = i ? (0.35 + 0.65 * ((i * 0.618) % 1)) * w * 0.5 : 0, k = 1 - (r / (w * 0.5 + 0.001)) * 0.45, m = new THREE.Mesh(geo, glow({ color: HOT[i % 3] })); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.6); g.add(m); l.push([m, k, i]); const c = new THREE.Mesh(geo, glow({ color: HOT[3] })); c.position.set(m.position.x, 0.01, m.position.z + 0.02); g.add(c); l.push([c, k * 0.55, i + 0.3]) }
  const sparks = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.014), glow({ color: HOT[2 + (i % 2)] })); g.add(m); return m })
  return { g, update(t) { for (const [m, k, s] of l) { const q = noise(t, s); m.scale.set(w * 0.42 * k * (1 - q * 0.12), h * k * (0.85 + q * 0.35), w * 0.42 * k * (1 + q * 0.12)); m.rotation.set(q * 0.12, t * 1.3 + s, noise(t * 0.7, s + 4) * 0.2) } sparks.forEach((m, i) => { const q = (t * (0.5 + i * 0.07) + i * 0.37) % 1; m.position.set(noise(t * 0.3, i) * w * 0.5, h * 0.6 + q * h * 2.2, 0); m.scale.setScalar(1 - q) }) } }
}

/** Runes riding round over a slowly turning pool of light. */
function runes() {
  const g = new THREE.Group(), u = { t: { value: 0 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xz / .4; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float t; uniform vec3 a, b; varying vec2 q;
    void main(){ float r = length(q), an = atan(q.y, q.x), s = .5 + .5 * sin(an * 3. + r * 9. - t * 1.6); s = smoothstep(.35, .9, s); vec3 c = mix(a * .45, b, s * (1. - r * .45)); c += b * exp(-r * r * 14.) * .5; gl_FragColor = vec4(c, .95 * (1. - smoothstep(.93, 1., r))); }` })); pool.position.y = 0.815; g.add(pool)
  const bar = new THREE.BoxGeometry(0.03, 1, 0.02), mat = glow(), SIGNS = [[[0, 0, 0.2, 0], [0.045, 0.04, 0.11, 0.8]], [[-0.04, 0, 0.2, 0], [0.04, 0, 0.2, 0], [0, 0, 0.1, 1.1]], [[0, 0, 0.2, 0], [0.04, 0.05, 0.1, -0.8], [-0.04, 0.05, 0.1, 0.8]], [[0, 0.045, 0.13, 0.7], [0, -0.045, 0.13, -0.7]], [[0, 0, 0.2, 0], [0.04, -0.03, 0.1, 0.7], [-0.04, 0.03, 0.1, 0.7]]]
  const l = SIGNS.map((s) => { const o = new THREE.Group(); for (const [x, y, h, r] of s) { const m = new THREE.Mesh(bar, mat); m.position.set(x, y, 0); m.scale.y = h; m.rotation.z = r; o.add(m) } g.add(o); return o })
  const motes = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.018), mat); g.add(m); return m })
  return { g, tint(z) { u.a.value.set('#5a4ae0').lerp(new THREE.Color(ZONES[z].color), 0.3); u.b.value.set('#b8a8ff').lerp(new THREE.Color(ZONES[z].color), 0.3); mat.color.copy(u.b.value) }, update(t) {
    u.t.value = t; l.forEach((o, i) => { const a = t * 0.7 + (i / l.length) * 6.283; o.position.set(Math.cos(a) * 0.5, 1.12 + Math.sin(t * 1.4 + i * 1.7) * 0.07, Math.sin(a) * 0.5); o.rotation.y = -a + Math.PI / 2 })
    motes.forEach((m, i) => { const q = (t * 0.28 + i / 9) % 1, a = t * 1.9 + i * 2.4, r = 0.34 * (1 - q * 0.75); m.position.set(Math.cos(a) * r, 0.83 + q * 0.85, Math.sin(a) * r); m.scale.setScalar(Math.sin(q * Math.PI)) }) } }
}

export function workshop(scene) {
  const F = { forge: fire(6, 0.52, 0.42), range: fire(4, 0.42, 0.2), still: fire(3, 0.16, 0.13), altar: runes() }, anvil = fire(4, 0.2, 0.2), G = {}, light = new THREE.PointLight('#ff9a4a', 0, 5, 1.6)
  const AT = { forge: [0, 0.66, 0.12], range: [0, 0.14, 0.3], still: [-0.25, 0.44, 0], altar: [0, 0, 0] }; for (const k in F) { const g = (G[k] = new THREE.Group()); F[k].g.position.set(...AT[k]); g.add(F[k].g); g.visible = false; scene.add(g) }
  anvil.g.position.set(-0.98, 0.56, 0.25); light.position.set(0, 1.1, 0.7); G.forge.add(anvil.g, light); let was = 0
  return (t, town, height, night) => {
    for (const k in G) G[k].visible = !!town; if (!town) return
    if (was !== town.zone) { was = town.zone; F.altar.tint(was); for (const k in G) { const s = town.slots[k]; G[k].position.set(s.x, height(s.x, s.z), s.z); G[k].rotation.y = s.rot } }
    for (const k in F) F[k].update(t); anvil.update(t * 1.2); light.intensity = (2.2 + 4 * night) * (1 + noise(t, 1) * 0.15)
  }
}
