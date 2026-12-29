// Water and lava: smooth depth, ripples that catch the sun, light dancing in the shallows, foam lapping at the shore.
import * as THREE from 'three'
import { SIZE, WATER, height, zoneAt } from '../sim/world.js'
import { mulberry32, smooth } from '../sim/rng.js'
import { shared } from './assets.js'
import { LOOK, CHUNK } from './terrain.js'
const C = (h) => new THREE.Color(h), P = LOOK.map((l) => l && { near: C(l.water[0]), deep: C(l.water[1]) }), SEA = C('#173a6a')
/** What floats on it, by land: lava, ice, bog scum. */
const TRAIT = [null, [0, 0, 0], [0, 0, 0], [0, 0, 1], [0, 0, 0], [0, 0, 0], [0, 1, 0], [1, 0, 0]]
const SPAN = 10, LAND = 2
/** How far every spot is from the shore, smoothed, so depth and foam follow the bank instead of the grid. */
function shoreMap() {
  const N = 1024, S = SIZE / N, D = S * 1.414, wet = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) wet[j * N + i] = height((i + 0.5) * S, (j + 0.5) * S) < WATER ? 1 : 0
  const far = (v) => { const d = new Float32Array(N * N); for (let k = 0; k < d.length; k++) d[k] = wet[k] === v ? 99 : 0
    for (let j = 1; j < N; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (d[k]) d[k] = Math.min(d[k], d[k - 1] + S, d[k - N] + S, d[k - N - 1] + D, d[k - N + 1] + D) }
    for (let j = N - 2; j >= 0; j--) for (let i = N - 2; i > 0; i--) { const k = j * N + i; if (d[k]) d[k] = Math.min(d[k], d[k + 1] + S, d[k + N] + S, d[k + N + 1] + D, d[k + N - 1] + D) } return d }
  const a = far(1), b = far(0); let s = new Float32Array(N * N), t = new Float32Array(N * N); for (let k = 0; k < s.length; k++) s[k] = Math.max(-LAND, Math.min(SPAN - LAND, a[k] - b[k]))
  for (let n = 0; n < 3; n++) { for (let k = 1; k < s.length - 1; k++) t[k] = (s[k - 1] + s[k] * 2 + s[k + 1]) / 4; for (let k = N; k < s.length - N; k++) s[k] = (t[k - N] + t[k] * 2 + t[k + N]) / 4 }
  const o = new Uint8Array(N * N); for (let k = 0; k < o.length; k++) o[k] = ((s[k] + LAND) / SPAN) * 255
  const x = new THREE.DataTexture(o, N, N, THREE.RedFormat); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x
}
/** One tiling pattern: red is a net of bright lines, as light makes on a stream bed; green and blue are which way the ripples lean; alpha is cloudy noise. */
function pattern() {
  const s = 256, G = 7, r = mulberry32(31), pt = Array.from({ length: G * G }, (_, i) => [((i % G) + 0.12 + r() * 0.76) / G, (((i / G) | 0) + 0.12 + r() * 0.76) / G]), o = new Uint8Array(s * s * 4), H = new Float32Array(s * s), fl = Array.from({ length: 26 }, () => { const a = Math.round((r() - 0.5) * 18), b = Math.round((r() - 0.5) * 18); return [a, b, r() * 6.28, 1 / (2.5 + Math.hypot(a, b))] }), cl = Array.from({ length: 12 }, () => [Math.round((r() - 0.5) * 9), Math.round((r() - 0.5) * 9), r() * 6.28])
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = x / s, v = y / s, gi = (u * G) | 0, gj = (v * G) | 0; let a = 9, b = 9
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = pt[((gj + j + G) % G) * G + ((gi + i + G) % G)], X = p[0] + (gi + i < 0 ? -1 : gi + i >= G ? 1 : 0) - u, Y = p[1] + (gj + j < 0 ? -1 : gj + j >= G ? 1 : 0) - v, d = Math.hypot(X, Y) * G; if (d < a) { b = a; a = d } else if (d < b) b = d }
    let h = 0, c = 0; for (const [p, q, f, w] of fl) h += Math.sin((u * p + v * q) * 6.2832 + f) * w; for (const [p, q, f] of cl) c += Math.sin((u * p + v * q) * 6.2832 + f); H[y * s + x] = h; const k = (y * s + x) * 4; o[k] = Math.max(0, 1 - (b - a) * 2.4) ** 1.6 * 255; o[k + 3] = Math.max(0, Math.min(255, 128 + c * 26))
  }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const k = (y * s + x) * 4, at = (i, j) => H[((j + s) % s) * s + ((i + s) % s)]; o[k + 1] = Math.max(0, Math.min(255, 128 + (at(x + 1, y) - at(x - 1, y)) * 520)); o[k + 2] = Math.max(0, Math.min(255, 128 + (at(x, y + 1) - at(x, y - 1)) * 520)) }
  const t = new THREE.DataTexture(o, s, s); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
let wat, maps
export function waterChunk(cx, cz) {
  const X = cx * CHUNK, Z = cz * CHUNK, g = new THREE.PlaneGeometry(CHUNK, CHUNK, CHUNK, CHUNK).rotateX(-Math.PI / 2).translate(X + CHUNK / 2, WATER, Z + CHUNK / 2), p = g.attributes.position, n = p.count, dep = new Float32Array(n), near = new Float32Array(n * 3), deep = new Float32Array(n * 3), trait = new Float32Array(n * 3); let wet = false
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), zn = zoneAt(x, z), h = height(x, z), sea = smooth(-1.7, -2.4, h), a = P[zn].near, b = P[zn].deep.clone().lerp(SEA, sea * (LOOK[zn].lava ? 0 : 1)); dep[i] = WATER - h; if (dep[i] > -0.2) wet = true; near.set([a.r, a.g, a.b], i * 3); deep.set([b.r, b.g, b.b], i * 3); trait.set(TRAIT[zn].map((q, k) => (k ? q * (1 - sea) : q)), i * 3) }
  if (!wet) { g.dispose(); return null }
  g.setAttribute('depth', new THREE.BufferAttribute(dep, 1)); g.setAttribute('near', new THREE.BufferAttribute(near, 3)); g.setAttribute('deep', new THREE.BufferAttribute(deep, 3)); g.setAttribute('trait', new THREE.BufferAttribute(trait, 3))
  maps ??= { shore: shoreMap(), pat: pattern() }
  wat ??= new THREE.ShaderMaterial({
    transparent: true, fog: true, depthWrite: false, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), light: { value: 1 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: C('#fff') }, sky: { value: C('#cfe6f4') }, uShore: { value: maps.shore }, uPat: { value: maps.pat } },
    vertexShader: `uniform float uTime; attribute float depth; attribute vec3 near, deep, trait; varying float vD; varying vec3 vN, vP, vW, vT;
      #include <fog_pars_vertex>
      void main(){ vec3 q=position; vD=depth; vT=trait; vN=near; vP=deep; q.y+=(sin(q.x*1.3+uTime*1.1)+cos(q.z*1.6+uTime*.9))*.018; vW=q; vec4 mvPosition=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float light; uniform vec3 sunDir, sunCol, sky; uniform sampler2D uShore, uPat; varying float vD; varying vec3 vN, vP, vW, vT;
      #include <common>
      #include <fog_pars_fragment>
      void main(){ if(vD<-.14) discard; vec2 w=vW.xz; float T=uTime, lava=smoothstep(.4,.6,vT.x), ice=vT.y, scum=vT.z, slow=mix(1.,.3,max(lava,scum*.6));
        float off=texture2D(uShore,w/uSize).r*${SPAN.toFixed(1)}-${LAND.toFixed(1)};
        vec4 a=texture2D(uPat,w*.085+vec2(T*.013,T*.008)*slow), b=texture2D(uPat,vec2(w.y,-w.x)*.13+vec2(-T*.011,T*.016)*slow), far=texture2D(uPat,w*.021+vec2(T*.003,-T*.002)*slow);
        vec2 lean=(a.gb-.5)+(b.gb-.5)*vec2(.8,-.8); float n=(a.a+b.a)*.5, d=off+(n-.5)*1.1, web=texture2D(uPat,w*.19+lean*.05+T*.006*slow).r*texture2D(uPat,vec2(-w.y,w.x)*.16-lean*.05+T*.009*slow).r;
        vec3 up=normalize(vec3(-lean.x*.75,1.,-lean.y*.75)), eye=normalize(vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)); if(!isOrthographic) eye=normalize(cameraPosition-vW);
        // clear water
        float dark=smoothstep(.1,3.4,d); vec3 c=mix(vN,vP,dark); c*=.96+(far.a-.5)*.45+(n-.5)*.3;
        c+=vN*web*1.5*smoothstep(3.4,.2,d)*(1.-scum*.7); c+=vN*pow(max(a.r*b.r,0.),1.5)*.1*dark;
        float face=pow(1.-max(dot(up,eye),0.),2.2); c=mix(c,mix(vN,sky,.45),clamp((face-.09)*.95,0.,.3)*(1.-scum*.5));
        float glint=pow(max(dot(up,normalize(eye+sunDir)),0.),190.); c+=sunCol*smoothstep(.25,.75,glint)*.85*(1.-scum*.7);
        float alpha=mix(mix(.5,.8,scum),.95,smoothstep(0.,2.2,d)); c*=1.-scum*.22;
        // foam: a ragged line on the bank and two that wash in behind it
        float lap=sin(off*3.1+T*.8*slow+far.a*9.), rag=a.a*.55+b.r*.5+b.a*.25, foam=smoothstep(.5,.2,abs(off-.42+(rag-.6)*.7+.09*sin(T*.9+w.x*.5))*2.2)*smoothstep(.38,.72,rag+(far.a-.5)*.5)*.6; foam=max(foam,smoothstep(.8,1.,lap)*smoothstep(2.3,.5,off)*smoothstep(.5,.85,rag)*.5);
        // bog scum and ice lie on top in patches
        float mat=smoothstep(.47,.52,far.a*.35+a.a*.5+b.a*.15+smoothstep(2.2,0.,off)*.12)*scum; c=mix(c,mix(vec3(.17,.23,.035),vec3(.33,.4,.07),a.r*.6+b.a*.5),mat*.85); alpha=mix(alpha,1.,mat*.7); foam*=1.-scum*.55;
        vec4 floe=texture2D(uPat,w*.036+vec2(T*.0012,0.)); float crack=smoothstep(.2,.42,floe.r), sheet=ice*smoothstep(.47,.5,floe.a*.62+far.a*.18+smoothstep(3.4,0.,off)*.24)*(1.-crack), rim=ice*smoothstep(.43,.47,floe.a*.62+far.a*.18+smoothstep(3.4,0.,off)*.24)*(1.-smoothstep(.1,.3,floe.r))-sheet;
        c=mix(c,vec3(.72,.87,.96)*(.86+n*.26),sheet*.86); c+=max(rim,0.)*.1; alpha=mix(alpha,1.,sheet); foam*=1.-sheet;
        c=mix(c,mix(vec3(.93,.98,.97),vec3(.5,.55,.22),scum),clamp(foam,0.,1.)*.88); alpha=mix(alpha,1.,clamp(foam,0.,1.)*.8); c*=mix(light,light*light,scum);
        // lava: dark crust drifting on a glow that shows through the cracks and along the bank
        if(lava>.01){ vec4 q=texture2D(uPat,w*.052+lean*.035+vec2(T*.0035,T*.002)), z=texture2D(uPat,w*.11-lean*.03-vec2(T*.002,T*.004)); float beat=.88+.12*sin(T*.8+far.a*12.), heat=clamp(smoothstep(.12,.95,q.r)*.86+z.r*.16+smoothstep(.95,.0,off+(n-.5)*.9)*.75+smoothstep(.62,.8,far.a)*.35,0.,1.3)*beat;
          vec3 l=mix(vec3(.085,.022,.018)*(1.+n*1.2),vec3(.78,.09,.012),smoothstep(.04,.42,heat)); l=mix(l,vec3(1.,.36,.035),smoothstep(.4,.85,heat)); l=mix(l,vec3(1.,.82,.34),smoothstep(.88,1.3,heat)); c=mix(c,l,lava); alpha=mix(alpha,1.,lava); }
        // thin out to nothing on the bank, so the wet ground shows through and there is no hard line
        float edge=off+(n-.5)*.35+.05*sin(T*.9+w.x*.5+w.y*.4), fade=smoothstep(mix(-.12,-.2,lava),mix(.9,.4,lava),edge)*smoothstep(-.02,.16,vD); c=mix(c,vec3(.62,.07,.012),lava*(1.-fade)*.8);
        gl_FragColor=vec4(c,alpha*fade);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const m = new THREE.Mesh(g, wat); m.renderOrder = 0.2; m.frustumCulled = false; return m
}
/** Night dims it, and it glints and mirrors with whatever sun, moon and sky there are. */
export function waterLight(v, dir, sun, sky) { if (!wat) return; const u = wat.uniforms; u.light.value = v; u.sunDir.value.copy(dir); u.sunCol.value.copy(sun).multiplyScalar(0.35 + 0.65 * v); u.sky.value.copy(sky) }
