import * as THREE from 'three'
import { SIZE, WATER, height, zoneAt, ridge, roadDist, wetness } from '../sim/world.js'
import { noise2, mulberry32, smooth } from '../sim/rng.js'
import { grain } from './ground.js'
import { shared } from './assets.js'
import { shoreDist } from './shore.js'
export const CHUNK = 32
const C = (h) => new THREE.Color(h)
/** Ground, path, rock and liquid colours, light and weather of each zone. */
export const LOOK = [null,
  { g: ['#5f9a3c', '#8fbf52', '#457a34'], dirt: '#b0905e', rock: '#8a877c', water: ['#7ad0dc', '#2a6a94'], sun: '#fff0c4', sky: '#cfe6f4', low: '#5a6a3a', shine: 3.2, fill: 1.5, fx: 'pollen' },
  { g: ['#3e6e68', '#5c9486', '#2c5056'], dirt: '#9a94a8', rock: '#545a72', water: ['#a8d4ff', '#28408c'], sun: '#dce2ff', sky: '#b0c0ee', low: '#34506a', shine: 2.5, fill: 1.8, fx: 'fireflies' },
  { g: ['#66692f', '#85893c', '#474f27'], dirt: '#6a5334', rock: '#565240', water: ['#a8b84a', '#3e4a1c'], sun: '#f2e6a8', sky: '#ccd49c', low: '#48482a', shine: 2.6, fill: 1.4, fx: 'gnats' },
  { g: ['#a3813c', '#c9a04a', '#7f6236'], dirt: '#a89684', rock: '#77695e', water: ['#8ad4e0', '#2f6f92'], sun: '#ffdcae', sky: '#ecdccc', low: '#6a4a34', shine: 3.1, fill: 1.35, fx: 'leaves' },
  { g: ['#dbae66', '#edca86', '#c6934f'], dirt: '#f0d8a4', rock: '#b07c48', water: ['#7af0e0', '#1c8c9c'], sun: '#ffeab8', sky: '#ffe8c4', low: '#8a6030', shine: 3.4, fill: 1.35, fx: 'sand' },
  { g: ['#d6e4ee', '#f2f7fb', '#b4c8da'], dirt: '#a9b3c2', rock: '#6c7a90', water: ['#b8ecff', '#4286b8'], sun: '#fff6ee', sky: '#d6e8fa', low: '#8096b4', shine: 2.35, fill: 1.35, fx: 'snow' },
  { g: ['#463e44', '#5c5054', '#342e36'], dirt: '#76655e', rock: '#2a252c', water: ['#ffb43a', '#d8380f'], sun: '#ffc4a0', sky: '#d49a98', low: '#54262a', shine: 2.7, fill: 1.4, fx: 'embers', lava: 1 },
]
const P = LOOK.map((l) => l && { g: l.g.map(C), dirt: C(l.dirt), rock: C(l.rock), deep: C(l.water[1]), sand: C(l.dirt).lerp(C('#efe0b8'), 0.35) })
/** Zone at a point with a ragged edge, so borders look grown rather than cut. */
const zoneSoft = (x, z) => zoneAt(x + (noise2(x * 0.6, z * 0.6) - 0.5) * 6, z + (noise2(x * 0.6 + 40, z * 0.6) - 0.5) * 6)
/** How grassy and how rippled the ground of each land is. */
const KIND = [null, [1, 0], [0.9, 0], [0.8, 0], [0.6, 0], [0, 1], [0, 0.35], [0.1, 0]]
/** The colour of the ground. With `earth` the bare earth colour is handed back apart, with how much of it shows. */
export function groundColor(x, z, out = new THREE.Color(), earth = null) {
  const zn = zoneSoft(x, z), p = P[zn], n = noise2(x * 0.13, z * 0.13), n2 = noise2(x * 0.5 + 40, z * 0.5), h = height(x, z), rd = roadDist(x, z)
  out.copy(p.g[0]).lerp(p.g[1], smooth(0.45, 0.8, n)).lerp(p.g[2], smooth(0.45, 0.15, n) * 0.85).lerp(p.g[1], smooth(0.7, 0.95, n2) * 0.5)
  const path = smooth(1.9, 0.9, rd + (n2 - 0.5) * 0.9) * 0.92, bare = path && path * smooth(1.7, 3.6, -shoreDist(x, z) + (n2 - 0.5) * 1.2) /* paths peter out before they reach water */, rk = ridge(x, z), late = (c) => { c.lerp(p.rock, smooth(0.12, 0.4, rk)); if (rk > 0.3) c.multiplyScalar(0.85 + n2 * 0.4); return c.lerp(p.sand, smooth(0.18, 0, h) * 0.8).lerp(p.deep, smooth(-0.3, -1.1, h) * 0.8) }
  if (earth) { const soft = smooth(0.4, 0.1, rk) * smooth(-0.1, 0.15, h); late(earth.c.copy(p.dirt)); earth.w = bare; earth.grass = KIND[zn][0] * soft; earth.ripple = KIND[zn][1] * soft; return late(out) }
  return late(out.lerp(p.dirt, bare))
}
/** The ground's own material: matt, with grass and grit you can see, ragged edges where grass gives way to earth, and shade where things stand. */
function soil() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }), blades = { value: grain('blades') }, grit = { value: grain('grit') }
  m.onBeforeCompile = (s) => {
    for (const k in shared) if (k !== 'uNight') s.uniforms[k] = shared[k]; s.uniforms.uBlades = blades; s.uniforms.uGrit = grit
    s.vertexShader = 'attribute vec4 earth; attribute vec2 kind; varying vec4 vEarth; varying vec2 vKind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEarth = earth; vKind = kind;')
    s.fragmentShader = 'uniform sampler2D uShade, uBlades, uGrit; varying vec4 vEarth; varying vec2 vKind; vec2 lean;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      { vec2 w = vFowW.xz; vec4 a = texture2D(uBlades, w * .27), b = texture2D(uGrit, w * .31), wide = texture2D(uGrit, vec2(w.y, -w.x) * .043); vec2 shade = texture2D(uShade, w / uSize).rg;
        float bare = clamp(vEarth.a + smoothstep(.05, .9, shade.g) * .62 * (1. - vEarth.a), 0., 1.), edge = (a.r - .5) * 1.1 * vKind.x + (b.r - .5) * .9 + (wide.r - .5) * .7; bare = smoothstep(.3, .7, bare + edge * (1. - abs(bare * 2. - 1.)));
        float grass = vKind.x * (1. - bare), wave = sin(dot(w, vec2(3.1, 5.2)) + sin(w.x * .7 + w.y * .3) * 1.6 + sin(w.y * 1.3) * .5 + wide.r * 5.), rip = vKind.y * (1. - bare * .6);
        float tone = 1. + (a.r - .5) * .62 * grass + (b.r - .5) * .6 * (1. - grass * .8) + (wide.r - .5) * .34 + wave * .06 * rip;
        diffuseColor.rgb *= mix(vColor.rgb, vEarth.rgb, bare) * tone * (1. - .58 * shade.r) * mix(1., .66, smoothstep(.02, -.3, vFowW.y + (b.r - .5) * .22 + (wide.r - .5) * .3)); // damp, and darker, just above the water
        lean = (a.gb - .5) * .9 * grass + (b.gb - .5) * .75 * (1. - grass) + vec2(.51, .86) * wave * .2 * rip; }`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal - (viewMatrix * vec4(lean.x, 0., lean.y, 0.)).xyz);')
  }
  m.customProgramCacheKey = () => 'soil'; return m
}
let mat
export function terrainChunk(cx, cz) {
  mat ??= soil()
  const S = 0.5, n = CHUNK / S, w = n + 1, X = cx * CHUNK, Z = cz * CHUNK, T = n * n * 6, pos = new Float32Array(T * 3), nor = new Float32Array(T * 3), col = new Float32Array(T * 3), ear = new Float32Array(T * 4), kin = new Float32Array(T * 2), H = new Float32Array(w * w), K = Array(w * w), N = Array(w * w), E = Array(w * w)
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = X + i * S, z = Z + j * S, k = j * w + i; H[k] = height(x, z); K[k] = groundColor(x, z, undefined, (E[k] = { c: new THREE.Color() })); N[k] = new THREE.Vector3(height(x - 0.5, z) - height(x + 0.5, z), 1, height(x, z - 0.5) - height(x, z + 0.5)).normalize() }
  let v = 0
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * w + i, q = (i + j) % 2 ? [a, a + w, a + 1, a + 1, a + w, a + w + 1] : [a, a + w, a + w + 1, a, a + w + 1, a + 1], steep = N[a].y < 0.82
    for (let t = 0; t < 6; t++) { const k = q[t], x = X + (k % w) * S, z = Z + Math.floor(k / w) * S, f = 1 + (t < 3 ? 1 : -1) * ((i * 7 + j * 13) % 5) * (steep ? 0.035 : 0); pos.set([x, H[k], z], v * 3); nor.set([N[k].x, N[k].y, N[k].z], v * 3); col.set([K[k].r * f, K[k].g * f, K[k].b * f], v * 3); const e = E[k]; ear.set([e.c.r * f, e.c.g * f, e.c.b * f, e.w], v * 4); kin.set([e.grass, e.ripple], v * 2); v++ }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('earth', new THREE.BufferAttribute(ear, 4)); g.setAttribute('kind', new THREE.BufferAttribute(kin, 2))
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = H.some((h) => h > 3.5); return m
}
