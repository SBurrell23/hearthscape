// The portal: it closes in from the edges of the screen to the middle, then opens from the middle out on the other side.
import * as THREE from 'three'
export function veil() {
  const u = { t: { value: 0 }, shut: { value: 0 }, open: { value: 0 }, asp: { value: 1 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, scene = new THREE.Scene(), cam = new THREE.Camera(), still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform float t, shut, open, asp; uniform vec3 a, b; varying vec2 q;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    void main(){ vec2 p = q * vec2(asp, 1.); float far = length(vec2(asp, 1.)), r = length(p), an = atan(p.y, p.x), d = log(r + .06);
      float tw = an + d * 1.5 - t * 1.3, wave = .05 * sin(an * 5. + t * 5.) + .035 * sin(an * 8. - t * 7.);
      float s1 = pow(.5 + .5 * sin(tw * 3. + sin(d * 5. + t * 4.) * .6), 2.), s2 = pow(.5 + .5 * sin(tw * 5. + d * 6. + t * 5.), 6.);
      vec2 cell = vec2(fract(tw / 6.2832) * 40., d * 9. + t * 7.); float star = step(.965, h(floor(cell))) * smoothstep(.32, .0, length(fract(cell) - .5));
      float edge = r + wave * (.4 + r), R = (1. - shut) * (far * 1.15 + .36) - .16, H = open * (far * 1.15 + .2) - .1;
      float on = smoothstep(R, R + .12, edge) * smoothstep(H, H + .12, edge), rim = max(smoothstep(.28, .0, abs(edge - R - .06)) * step(.001, shut) * step(shut, .999), smoothstep(.3, .0, abs(edge - H - .06)) * step(.001, open));
      vec3 c = mix(a * .22, a * .75, s1) + b * (s2 * .32 + star * .8 + rim * .55 + exp(-r * r * 9.) * .35); gl_FragColor = vec4(c, on); }` })); m.frustumCulled = false; scene.add(m)
  return { tint(z) { u.a.value.set('#3a48ff').lerp(new THREE.Color(z), 0.22); u.b.value.set('#9ae0ff').lerp(new THREE.Color(z), 0.3) }, draw(renderer, t, asp, shut, open) { if (shut <= 0) return; u.t.value = still ? 0 : t; u.asp.value = asp; u.shut.value = shut; u.open.value = open; renderer.autoClear = false; renderer.render(scene, cam); renderer.autoClear = true } }
}
