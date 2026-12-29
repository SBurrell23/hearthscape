import * as THREE from 'three'
import { spawn } from './assets.js'
import { at, CHOP, CUTS, CAST, SPELL, sweep, charge } from './strike.js'
const THIGH = 0.4, SHIN = 0.36, LEG = THIGH + SHIN
/** Hip and knee angles that put the ankle z ahead of the hip with the hip lowered by c. */
const reach = (z, c) => { const y = LEG - c, D = Math.min(LEG - 0.002, Math.hypot(y, z)), a = Math.acos((THIGH * THIGH + D * D - SHIN * SHIN) / (2 * THIGH * D)), b = Math.acos((SHIN * SHIN + D * D - THIGH * THIGH) / (2 * SHIN * D)); return [-Math.atan2(z, y) - a, a + b] }
const PARTS = ['hips', 'torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'skirt', 'midL', 'midR', 'clawL', 'clawR', 'wingL', 'wingR', 'tail']
const mix = (a, b, t) => a + (b - a) * t, E = new THREE.Euler(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), ease = (t) => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))))
/** Animates a jointed Blender figure by rotating its parts. Joints ease towards a target pose, so moods blend. */
export class Rig {
  constructor(name) {
    this.root = new THREE.Group(); this.name = name; this.body = spawn(name); this.root.add(this.body); this.j = {}; this.rest = {}
    for (const p of PARTS) { const o = this.body.getObjectByName(`${name}_${p}`); if (o) { this.j[p] = o; this.rest[p] = o.position.clone() } }
    const j = this.j; this.kind = j.foreL ? 'human' : j.midL ? 'bug' : j.wingL && !j.legL ? 'fly' : j.torso && j.armL?.parent === j.torso ? 'biped' : 'beast'
    this.size = this.kind === 'human' ? this.rest.hips.y / 0.86 : 1; if (j.skirt) this.tailor(); this.phase = Math.random() * 6; this.at = {}; this.held = null; this.walk = 0; this.mats = new Map()
    this.body.traverse((m) => { if (m.isMesh) { if (!this.mats.has(m.material)) this.mats.set(m.material, this.copy(m.material)); m.material = this.mats.get(m.material) } }); this.flash = 0; this.k = new Set()
  }
  copy(m) { const c = m.clone(); c.name = m.name; return c }
  play(name) { if (name === 'swing') this.cuts = this.since('swing') > 3 ? 1 : (this.cuts ?? 0) + 1; this.at[name] = performance.now() / 1000 }
  since(name) { return performance.now() / 1000 - (this.at[name] ?? -99) }
  /** Put an item model in the right hand (null empties it). A bow goes in the left, with an arrow for the right. */
  hold(id) {
    if (this.heldId === id) return; this.heldId = id; this.held?.removeFromParent(); this.shaft?.removeFromParent(); this.held = this.shaft = this.glow = null; if (this.arc) this.arc.visible = false; this.blade = 0; if (!id || !this.j.foreR) return
    const o = spawn('i_' + id), bow = id.startsWith('bow'); this.upright = bow ? 'bow' : id.startsWith('staff') ? 'staff' : null
    o.position.set(0, -0.29, 0.03); o.rotation.set(Math.PI / 2, /^(pick|hatchet|sword|sickle)/.test(id) ? -Math.PI / 2 : 0, 0) /* heads and edges face the way the arm swings */
    if (id.startsWith('sword')) this.blade = new THREE.Box3().setFromObject(o.clone().rotateY(0)).getSize(V1).length() * 0.78; if (this.upright === 'staff') o.add((this.glow = charge(SPELL[+id.slice(5)] || '#ffffff')))
    this.j[bow ? 'foreL' : 'foreR'].add(o); this.held = o; this.grip = o.quaternion.clone(); this.wrist = 0; if (bow) { this.shaft = arrow('#d8c8a0'); o.add(this.shaft); this.cords = [0, 1].map(() => { const c = new THREE.Mesh((cordG ??= new THREE.CylinderGeometry(0.006, 0.006, 1, 4).translate(0, 0.5, 0)), (cordM ??= new THREE.MeshBasicMaterial({ color: '#f4ecd8' }))); o.add(c); return c }); const s = o.getObjectByName(o.name + '_string'); if (s) s.visible = false; const H = 0.42 + 0.03 * +id.slice(3), z = [3, 5, 7, 8].includes(+id.slice(3)) ? -0.05 : 0; this.nocks = [new THREE.Vector3(0, H, z), new THREE.Vector3(0, -H, z)] }
  }
  cloak(model) { if (this.cloakId === model) return; this.cloakId = model; this.cape?.removeFromParent(); this.cape = null; if (model && this.j.torso) { this.cape = spawn(model); this.j.torso.add(this.cape) } }
  /** What is being eaten, in the left hand: it shrinks with each of two bites and is gone before the hand comes down. */
  food(id, k) {
    if (this.foodId !== id) { this.foodId = id; this.snack?.removeFromParent(); this.snack = null; if (id && this.j.foreL) { const o = spawn('i_' + id); this.snackS = 0.2 / Math.max(0.2, ...new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).toArray()); o.position.set(0, -0.37, 0.05); this.j.foreL.add(o); this.snack = o } }
    if (this.snack) { this.snack.visible = k < 0.74; this.snack.scale.setScalar(this.snackS * (k < 0.36 ? 1 : k < 0.56 ? 0.75 : 0.5)) }
  }
  /** Gives this figure a skirt of its own to reshape, and notes how wide each part of it hangs at rest. */
  tailor() {
    this.cloth = []; const z = this.size; this.j.skirt.traverse((m) => { if (!m.isMesh) return; m.geometry = m.geometry.clone(); const p = m.geometry.attributes.position, ring = {}, l = []; for (let i = 0; i < p.count; i++) { const y = Math.round((p.getY(i) / z) * 50); ring[y] = Math.max(ring[y] ?? 0, Math.abs(p.getZ(i) / z)) } for (let i = 0; i < p.count; i++) l.push([p.getX(i) / z, p.getY(i) / z, p.getZ(i) / z, ring[Math.round((p.getY(i) / z) * 50)]]); this.cloth.push({ m, p, l }) }); this.hem = [0, 0, 0, 0]
  }
  /** Lets the skirt give way to the legs inside it: pushed out in front of the leading knee and behind the trailing heel. */
  drape(lL, kL, lR, kR, k) {
    const h = this.hem; [lL, kL, lR, kR].forEach((v, i) => (h[i] += (v - h[i]) * k)); const leg = (l, n) => { const ky = THIGH * Math.cos(l), kz = -THIGH * Math.sin(l), fy = ky + SHIN * Math.cos(l + n), fz = kz - SHIN * Math.sin(l + n); return (d) => (d <= 0 ? 0 : d < ky ? (kz * d) / ky : kz + (fz - kz) * Math.min(1, (d - ky) / Math.max(0.06, fy - ky))) }, L = leg(h[0], h[1]), R = leg(h[2], h[3]), z = this.size
    for (const { p, l } of this.cloth) { for (let i = 0; i < l.length; i++) { const [x, y, d, r] = l[i], s = -y - 0.02, a = L(s) * (0.5 + 0.5 * seg(x, -0.16, 0)), b = R(s) * (0.5 + 0.5 * seg(-x, -0.16, 0)), room = 0.1 * Math.min(1, Math.max(0, s) * 6), e = Math.max(r, (d > 0 ? Math.max(a, b) * 1.38 : -Math.min(a, b) * 1.6) + room); p.setZ(i, (r ? (d * e) / r : d) * z) } p.needsUpdate = true }
  }
  helm(model) { if (this.helmId === model) return; this.helmId = model; this.hat?.removeFromParent(); this.hat = null; const h = this.j.head; h.material.visible = true; if (model) { this.hat = spawn(model); h.add(this.hat) } }
  /** Bends one arm so its hand lands on a spot in the figure's own space, elbow towards `pole`. */
  grab(side, hand, pole, k) {
    const a = this.j['arm' + side], f = this.j['fore' + side], S = this.size, top = this.root; top.updateWorldMatrix(true, true); const m = top.matrixWorld, T = V0.copy(hand).multiplyScalar(S).applyMatrix4(m), O = a.getWorldPosition(V1), w = f.getWorldPosition(V2).distanceTo(O), l = HAND * f.getWorldScale(V3).x, D = V3.copy(T).sub(O), d = Math.max(0.05, Math.min(D.length(), (w + l) * 0.995)); D.normalize()
    const P = V4.copy(pole).transformDirection(m); P.addScaledVector(D, -P.dot(D)).normalize(); const c = Math.max(-1, Math.min(1, (w * w + d * d - l * l) / (2 * w * d))), E1 = D.clone().multiplyScalar(c * w).addScaledVector(P, Math.sqrt(1 - c * c) * w), F = D.clone().multiplyScalar(d).sub(E1).normalize()
    const qa = new THREE.Quaternion().setFromUnitVectors(V2.copy(f.position).normalize(), E1.normalize()), pa = a.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), base = top.getWorldQuaternion(new THREE.Quaternion()); a.quaternion.slerp(pa.multiply(qa), k); a.updateWorldMatrix(true, true)
    const qf = new THREE.Quaternion().setFromUnitVectors(DOWN, F), pf = a.getWorldQuaternion(base).invert(); f.quaternion.slerp(pf.multiply(qf), k)
  }
  /** Points what is held along `dir`, its broad side towards `edge`, both in the figure's own space. */
  point(dir, edge, k) {
    const y = V1.copy(dir).normalize(), x = V2.copy(edge).addScaledVector(y, -edge.dot(y)).normalize(), z = V3.crossVectors(x, y); this.root.updateWorldMatrix(true, false); this.held.parent.updateWorldMatrix(true, false)
    this.held.quaternion.slerp(this.held.parent.getWorldQuaternion(Q2).invert().multiply(this.root.getWorldQuaternion(Q)).multiply(Q.setFromRotationMatrix(MX.makeBasis(x, y, z))), k)
  }
  /** Where the head of the staff is, in the world. */
  tip(v) { return this.held ? this.held.localToWorld(v.set(0, 0.8, 0)) : null }
  /** Strings the bow, straight or drawn back to the right hand, and lays the arrow from there across the grip. */
  string(pull, loaded) {
    const o = this.held; o.updateWorldMatrix(true, false); const p = V0.copy(this.nocks[0]).setY(0); if (pull > 0) { const h = this.j.foreR; h.updateWorldMatrix(true, false); p.lerp(o.worldToLocal(V1.set(0, -HAND, 0.03).applyMatrix4(h.matrixWorld)), pull) } else p.z -= 0.1 - Math.min(0.1, this.since('swing') * 0.5) + Math.sin(this.since('swing') * 90) * 0.03 * Math.max(0, 1 - this.since('swing') * 4)
    this.cords.forEach((c, i) => { const n = this.nocks[i], d = V2.copy(p).sub(n); c.position.copy(n); c.scale.set(1, d.length(), 1); c.quaternion.setFromUnitVectors(UP, d.normalize()) }); this.shaft.visible = loaded; if (loaded) { const d = V2.set(0.02, 0.05, 0.06).sub(p), most = Math.max(0.05, d.z) * 0.14; d.y = Math.max(-most, Math.min(most, d.y)); d.x = Math.max(-most, Math.min(most, d.x)); d.z = Math.max(0.05, d.z); d.normalize() /* square to the bow, even as the hand comes up */; this.shaft.position.copy(p).addScaledVector(d, 0.4); this.shaft.scale.z = 1.28; this.shaft.quaternion.setFromUnitVectors(V3.set(0, 0, 1), d) }
  }
  set(p, x = 0, y = 0, z = 0, k = 1) { const o = this.j[p]; if (!o) return; this.k.add(p); Q.setFromEuler(E.set(x, y, z)); o.quaternion.slerp(Q, k) }
  /** s: { moving, mode, t (0-1 through a work swing), speed } */
  update(dt, s) {
    const j = this.j, k = Math.min(1, dt * 14), T = performance.now() / 1000; this.walk += ((s.moving ? 1 : 0) - this.walk) * Math.min(1, dt * 10); const w = this.walk; this.phase += dt * (s.moving ? (s.speed ?? 1) * (this.cloth ? 12 : 10.5) : 2); const ph = this.phase, sw = Math.sin(ph) * w, idle = Math.sin(T * 1.8 + this.phase * 0) * (1 - w); this.k.clear()
    if (this.flash > 0) { this.flash -= dt; const v = Math.max(0, this.flash * 4); for (const m of this.mats.values()) if (m.emissive) { m.emissive.setRGB(1, 0.25, 0.2); m.emissiveIntensity = v } }
    let hy = 0, bow = null, arms = null
    if (this.kind === 'human') {
      // every pose sets joint targets; the hips then drop just far enough to keep the lower foot on the ground
      const m = s.mode, t = s.t ?? 0, c = Math.cos(ph), i = 1 - w, br = Math.sin(T * 1.7), sway = Math.sin(T * 0.62) * i, turn = Math.max(-1, Math.min(1, s.turn ?? 0)), push = (s.moving ? 1 : 0) - w
      let lL = -0.14 * w - sw * 0.82, lR = -0.14 * w + sw * 0.82, kL = 0.12 + w * (0.2 + 1.25 * Math.max(0, Math.cos(ph + 0.35))), kR = 0.12 + w * (0.2 + 1.25 * Math.max(0, -Math.cos(ph + 0.35))), wide = 0.05 * i, lift0 = Math.abs(sw) * 0.05
      if (this.cloth) { lL *= 0.62; lR *= 0.62; kL = 0.12 + (kL - 0.12) * 0.5; kR = 0.12 + (kR - 0.12) * 0.5 } // short steps in a long skirt
      let flat = 1 - 0.4 * w, side = 0, wrist = 0, fwd = 0, quick = 1
      lL -= 0.06 * i - sway * 0.05; lR -= 0.06 * i + sway * 0.05; kL += Math.max(0, -sway) * 0.16; kR += Math.max(0, sway) * 0.16
      let tx = 0.17 * w + push * 0.22 + br * 0.018 * i + 0.03, ty = sw * 0.24, tz = -turn * 0.2 * w - c * 0.05 * w + sway * 0.05, hip = [0.03 * w, -sw * 0.16, c * 0.06 * w - sway * 0.06], hx = -tx * 0.7, hY = -ty * 0.8 + turn * 0.45, hz = -tz * 0.6, slide = sway * 0.035
      let aL = [sw * 0.85 + 0.05 * i, 0, 0.12 + br * 0.02 * i], aR = [-sw * 0.85 + 0.05 * i, 0, -0.12 - br * 0.02 * i], fL = -0.38 * i - w * (1.05 - sw * 0.4) + br * 0.04 * i, fR = -0.38 * i - w * (1.05 + sw * 0.4) - br * 0.04 * i
      if (!s.moving && (!m || m === 'idle')) {
        // standing about: look around, and now and then roll the shoulders or check the wrist screen
        hY += (Math.sin(T * 0.43) * 0.6 + Math.sin(T * 0.97 + 1) * 0.4) * 0.55 * i; hx += Math.sin(T * 0.71) * 0.07 * i; ty += Math.sin(T * 0.43) * 0.1 * i
        const cy = T % 19, a1 = seg(cy, 6, 6.6) - seg(cy, 8.6, 9.3), a2 = seg(cy, 14, 14.7) - seg(cy, 15.6, 16.4)
        if (a1 > 0) { aL = [mix(aL[0], -0.85, a1), 0, mix(aL[2], -0.25, a1)]; fL = mix(fL, -1.5, a1); hx = mix(hx, 0.32, a1); hY = mix(hY, 0.3, a1) }
        if (a2 > 0) { aL = [mix(aL[0], 0.35, a2), 0, mix(aL[2], 0.5, a2)]; aR = [mix(aR[0], 0.35, a2), 0, mix(aR[2], -0.5, a2)]; fL = mix(fL, -1.1, a2); fR = mix(fR, -1.1, a2); tx = mix(tx, -0.14, a2); hx = mix(hx, -0.15, a2) }
      }
      if (!s.moving) {
        const up = seg(t, 0.35, 0.72), dn = seg(t, 0.78, 0.92), lift = up - dn, bump = dn * (1 - seg(t, 0.92, 1)), plant = (zf, zb, c) => { c = Math.max(c, LEG - Math.sqrt(LEG * LEG * 0.985 - Math.max(zf * zf, zb * zb))); [lL, kL] = reach(zf, c); [lR, kR] = reach(-zb, c); wide = 0.13; hY = hx = hz = 0; tz = 0 }
        /** Both feet flat on the ground, one ahead of the other: a bends the front knee, b the back one. */
        const stance = (a, b) => plant(THIGH * Math.sin(a) - SHIN * Math.sin(a * 0.5), THIGH * Math.sin(b * 0.4) + SHIN * Math.sin(b * 1.0), 0.03 + a * 0.08 + b * 0.05)
        if (m === 'chop' && this.held) {
          const r = at(CHOP, t, this.row ??= []), fast = t > 0.8 || t < 0.05; fwd = r[14]; plant(0.27 - fwd, 0.27 + fwd, r[15]); fwd += Math.max(0, Math.min(0.5, (s.gap ?? 0) - 1.15)) /* stand up close, however far off the click left you */; tx = r[12]; ty = r[13]; hip = [0, ty * 0.4, 0]; hY = -ty * 0.85; hx = -tx * 0.5; quick = fast ? 2.6 : 1
          arms = { R: V5.set(r[0], r[1], r[2] + fwd), L: V6.set(r[9], r[10], r[11] + fwd), dir: V8.set(r[3], r[4], r[5]), edge: V9.set(r[6], r[7], r[8]), k: 1 - (fast ? 0.2 : 0.74) ** (dt * 60) }
        }
        if (m === 'mine') { stance(0.35 - lift * 0.2 + bump * 0.15, 0.4 - lift * 0.15); aR = [-0.7 - 1.9 * lift, 0, 0.1]; fR = -0.8 * lift - 0.15; aL = [-0.7 - 1.7 * lift, 0, -0.35]; fL = -0.5 - 0.5 * lift; tx = 0.42 - 0.52 * lift + bump * 0.12; hx = -0.25 + 0.2 * lift; ty = 0.12 * lift }
        if (m === 'pick' || m === 'fix') { const q = Math.sin(T * (m === 'fix' ? 11 : 5)) * 0.2; lL = -1.25; kL = 1.6; lR = -0.35; kR = 1.6; wide = 0.1; tx = 0.5 + q * 0.12; ty = q * 0.4; aR = [-1.1 + q, 0, 0.1]; aL = [-1.0 - q, 0, -0.1]; fR = -0.5 - q * 0.8; fL = -0.5 + q * 0.8; hx = -0.1; hY = -ty; hz = tz = 0 }
        if (m === 'fish') { const cast = seg(t, 0.72, 0.85) * (1 - seg(t, 0.9, 1)), q = Math.sin(T * 2.1) * 0.05; stance(0.28 - cast * 0.12, 0.25 + cast * 0.25); aR = [-0.85 - 0.8 * cast + q, 0, 0]; fR = -0.4 - 0.5 * cast; aL = [-0.8 - 0.5 * cast + q, 0, -0.3]; fL = -0.85; tx = 0.12 + q - 0.3 * cast; ty = -0.12 + 0.25 * cast; hx = 0.08 }
        if (m === 'scan') { stance(0.18, 0.2); const q = Math.sin(T * 1.6); aR = [-1.35 + q * 0.08, q * 0.12, 0]; fR = -0.25; aL = [-0.5, 0, 0.12]; fL = -1.1; tx = 0.1; ty = q * 0.16; hx = -0.1; hY = -q * 0.08 }
        if (m === 'craft') { const q = Math.sin(T * 7.5), e = Math.sin(T * 1.3); stance(0.2, 0.22); aR = [-1.0 + q * 0.32, 0, 0.18]; fR = -0.75 - q * 0.3; aL = [-0.95 - q * 0.1, 0, -0.18]; fL = -0.8 + e * 0.15; tx = 0.28 + q * 0.025; ty = -0.08 + e * 0.14; tz = e * 0.05; hx = 0.18; hY = -e * 0.12 }
        if (m === 'steal') { const q = seg(t, 0.45, 0.75) - seg(t, 0.82, 0.97), l = Math.sin(T * 2.4); stance(0.55, 0.6); tx = 0.42 + q * 0.12; ty = -0.25 - q * 0.3; hip = [0, ty * 0.3, 0]; aR = [-0.75 - q * 0.75, 0, 0.1]; fR = -1.0 + q * 0.75; aL = [-0.4, 0, 0.25]; fL = -1.3; hx = -0.35; hY = -ty + l * 0.4 * (1 - q) }
        if (m === 'stun') { const l = Math.sin(T * 3), q = Math.cos(T * 3); lL = -0.1; lR = 0.05; kL = 0.35 + l * 0.1; kR = 0.3 - l * 0.1; wide = 0.12; tx = 0.22 + q * 0.08; tz = l * 0.14; hx = 0.4 + q * 0.15; hz = l * 0.25; hY = q * 0.2; aL = [0.15 + l * 0.12, 0, 0.2]; aR = [0.15 - l * 0.12, 0, -0.2]; fL = fR = -0.2 }
        // Side on to the target, feet well apart. A new arrow comes up from the hip, onto the string, and back to the jaw.
        if (m === 'fight' && s.style === 'ranging') {
          const a = this.since('swing'), off = a < 0.34 ? 1 - seg(a, 0.12, 0.34) : 0, q = off ? 0 : t, get = seg(q, 0.1, 0.24) - seg(q, 0.27, 0.42), nock = seg(q, 0.27, 0.42), d = seg(q, 0.46, 0.76), hold = d * Math.sin(T * 9) * 0.004
          side = 1; wide = 0.27; lL = lR = 0.02; kL = 0.1; kR = 0.12; lift0 = -0.028; ty = -1.22 + 0.1 * (1 - d); hip = [0, -1.12, 0]; tx = 0; tz = -0.05 * d + 0.03 * off; hY = 1.12; hx = 0.03; hz = 0; slide = -0.02 * d
          bow = { nock, d, off, L: V5.set(0.0 + hold, 1.33 - 0.1 * get + hold, 0.62 - 0.05 * get), R: off ? V6.set(-0.22, 1.36, -0.3) : V6.set(mix(-0.08, -0.3, get), mix(1.31 + hold, 0.95, get), mix(mix(0.42, 0.02, d), -0.12, get)) }; if (q < 0.1 && !off) bow.R.set(-0.16, 1.2, 0.3)
        }
        else if (m === 'fight' && this.held && (this.blade || this.glow)) {
          // a sword or a staff: one timeline runs from the wind-up, through the blow at 0, back to guard. Cuts take turns.
          const a = this.since('swing'), x = a < 0.84 ? a : Math.max(-0.85, (t - 1) * 1.7), n = (this.cuts ?? 0) + (a < 0.84 ? 2 : 0), rows = this.glow ? CAST : CUTS[n % 3], r = at(rows, x, this.row ??= []), hop = Math.sin(T * 3.2) * 0.008 * (1 - seg(x, -0.5, -0.1) * (1 - seg(x, 0.5, 0.8))), gather = this.glow ? seg(x, -0.8, -0.1) * (x < 0 ? 1 : 0) : 0
          fwd = r[14]; plant(0.27 - fwd, 0.25 + fwd, r[15] + hop); tx = r[12]; ty = r[13]; hip = [0, ty * 0.35, 0]; hY = -ty * 0.85; hx = -tx * 0.6; quick = x > -0.05 && x < 0.36 ? 2.6 : 1
          arms = { x, rows, gather, R: V5.set(r[0], r[1] + hop, r[2] + fwd), L: V6.set(r[9] + Math.cos(T * 9) * 0.05 * gather, r[10] + hop + Math.sin(T * 9) * 0.05 * gather, r[11] + fwd), dir: V8.set(r[3], r[4], r[5]), edge: this.glow ? V9.set(1, 0, 0) : V9.set(r[6], r[7], r[8]).cross(V8), k: 1 - (x > -0.03 && x < 0.36 ? 0.12 : 0.74) ** (dt * 60) }
        }
        else if (m === 'fight' && s.style === 'magic') { const a = this.since('swing'), c = a < 0.5 ? Math.sin(Math.min(1, a / 0.4) * Math.PI) : 0, ch = seg(t, 0.4, 0.9) * (1 - c); stance(0.3 + c * 0.2, 0.35); tx = 0.08 + c * 0.2 - ch * 0.1; ty = -0.25 + c * 0.5; hip = [0, ty * 0.3, 0]; aR = [-0.85 - ch * 1.0 - c * 0.75, 0, 0.1]; fR = -0.9 + ch * 0.4 + c * 0.8; aL = [-0.7 - ch * 0.6 - c * 0.5, 0, 0.35 * ch]; fL = -0.9 + c * 0.6; hY = -ty * 0.7; this.lean = c * 1.0 - ch * 0.25 }
        else if (m === 'fight') {
          // guard, cock the blade over the shoulder, cut down across the body, and come back to guard
          const a = Math.min(this.since('swing'), this.since('bite')), hit = a < 0.75 ? 1 - (1 - Math.min(1, a / 0.17)) ** 2 : 0, back = seg(a, 0.3, 0.75), cock = a < 0.75 ? 1 : seg(t, 0.42, 0.86), hop = Math.sin(T * 3.4) * 0.008, P = (g, w, h) => mix(mix(mix(g, w, cock), h, hit), g, a < 0.75 ? back : 0), arc = a < 0.17 ? Math.sin((a / 0.17) * Math.PI) : 0
          quick = a < 0.3 ? 2.6 : 1; fwd = P(0, -0.03, 0.1); plant(0.25 - fwd * 0.8, 0.25 + fwd * 0.8, P(0.05, 0.06, 0.085) + hop); tx = P(0.03, -0.04, 0.13); ty = P(-0.32, -0.72, 0.5)
          aR = [P(-0.6, -1.75, -0.95) - arc * 0.35, 0, P(-0.12, -0.6, 0.62)]; fR = P(-1.2, -1.3, -0.3); wrist = P(0.15, -0.15, 1.05); aL = [P(-0.45, -0.75, 0.4), 0, P(0.2, 0.15, 0.4)]; fL = P(-1.15, -0.95, -0.75); if (!this.held) fR += wrist * 0.4
          if (s.wind) { aR = [-2.7, 0, 0.1]; aL = [-2.5, 0, -0.1]; fR = fL = -0.5; tx = -0.1; ty = 0; wrist = 0 } hip = [0, ty * 0.35, 0]; hY = -ty * 0.85; hx = -tx * 0.6
        }
        if (m === 'snare') {
          // creep up with the hoop held back, swoop it over the creature, then twist it shut and lift the catch
          const cock = seg(t, 0.42, 0.62), down = seg(t, 0.66, 0.76), lift2 = seg(t, 0.84, 0.94), P = (g, w, h, l) => mix(mix(mix(g, w, cock), h, down), l, lift2), creep = Math.sin(T * 2.6) * 0.03 * (1 - cock), tug = lift2 * Math.sin(T * 26) * 0.05
          quick = t > 0.64 && t < 0.8 ? 2.4 : 1; fwd = P(0, -0.05, 0.16, 0.05); plant(0.27 - fwd * 0.7, 0.24 + fwd * 0.7, P(0.1, 0.09, 0.19, 0.09) + creep); tx = P(0.3, 0.1, 0.62, 0.22); ty = P(-0.2, -0.6, 0.32, 0.1); hip = [0, ty * 0.3, 0]; hY = -ty * 0.8; hx = P(-0.12, 0, -0.1, 0.25)
          aR = [P(-1.0, -2.0, -0.95, -1.15) + creep, 0, P(-0.2, -0.45, 0.22, 0.15)]; fR = P(-1.0, -0.95, -0.12, -0.75); wrist = P(0.5, 0.1, 1.25, 1.0) + tug; aL = [P(-0.6, -0.9, 0.35, -1.0), 0, P(0.3, 0.2, 0.55, -0.2)]; fL = P(-0.9, -0.6, -0.4, -0.9)
        }
        if (m === 'beam') { aR = [0, 0, -0.5]; aL = [0, 0, 0.5]; lift0 = 0.2 + Math.sin(T * 5) * 0.05 }
      }
      const drop = (l, n) => THIGH * (1 - Math.cos(l)) + SHIN * (1 - Math.cos(l + n)); hy = (lift0 - (j.legL ? Math.min(drop(lL, kL), drop(lR, kR)) : 0.1 * Math.sin(T * 2 + this.name.length))) * this.size
      if (m === 'dead') { this.body.rotation.x = -Math.PI / 2 } else this.body.rotation.x = 0
      // a mouthful, over whatever else is going on: the left hand comes up to the mouth, two bites, and down again
      const e = s.eat ?? null, up2 = e === null ? 0 : seg(e, 0, 0.24) - seg(e, 0.78, 1), nod = e === null ? 0 : up2 * Math.sin(Math.max(0, Math.min(1, (e - 0.26) / 0.5)) * Math.PI * 4)
      if (up2 > 0) { aL = [mix(aL[0], -1.35 + nod * 0.05, up2), mix(aL[1], -0.60, up2), mix(aL[2], 0.10, up2)]; fL = mix(fL, -1.85, up2); hx = mix(hx, s.sip ? -0.3 : 0.12 + nod * 0.09, up2); hY = mix(hY, 0.12, up2) }
      const soft = k * 0.6 // hands and head trail the body a little
      this.set('hips', ...hip, k); this.set('legL', lL - hip[0], -hip[1] * (1 - side), wide - hip[2], k); this.set('legR', lR - hip[0], -hip[1] * (1 - side), -wide - hip[2], k); this.set('shinL', kL, 0, 0, k); this.set('shinR', kR, 0, 0, k)
      const sole = (l, n) => Math.max(-0.95, Math.min(0.6, -(l + n) * (s.moving ? mix(flat, 0.35, seg(n, 0.4, 1.1)) : 1))); this.set('footL', sole(lL, kL), 0, hip[2] - wide, k); this.set('footR', sole(lR, kR), 0, hip[2] + wide, k); if (this.cloth) this.drape(lL - hip[0], kL, lR - hip[0], kR, k)
      this.body.position.z += (fwd * this.size - this.body.position.z) * Math.min(1, k * quick)
      this.set('torso', tx - hip[0], ty - hip[1], tz - hip[2], Math.min(1, k * quick)); this.set('head', hx, hY, hz, soft); if (bow) { for (const n of ['armL', 'armR', 'foreL', 'foreR']) this.k.add(n); this.grab('L', bow.L, V7.set(0.5, -1, 0), Math.min(1, k * 1.5)); this.grab('R', bow.R, V7.set(-0.55, 0.12, -1), Math.min(1, k * 1.8)) } else if (arms) { for (const n of ['armL', 'armR', 'foreL', 'foreR']) this.k.add(n); this.grab('R', arms.R, V7.set(-0.7, -0.6, -0.35), arms.k); this.point(arms.dir, arms.edge, arms.k); if (up2 > 0) { this.set('armL', ...aL, k); this.set('foreL', fL, 0, -0.07, k) } else this.grab('L', arms.L, V7.set(0.7, -0.6, -0.25), arms.k) } else { this.set('armL', ...aL, k); this.set('armR', ...aR, Math.min(1, k * quick)); this.set('foreL', fL, 0, -0.07, up2 > 0 ? k : soft); this.set('foreR', fR, 0, 0.07, m === 'fight' || m === 'snare' ? Math.min(1, k * quick) : soft) }
      if (this.blade || this.arc) { if (arms?.rows && this.blade) { if (!this.arc) this.root.add((this.arc = sweep())); this.arc.trace(arms.rows, arms.x, this.blade, this.size) } else if (this.arc) this.arc.visible = false }
      if (this.glow) this.glow.set(arms?.gather ?? 0, arms && arms.x >= 0 ? arms.x : 9, T)
      if (this.held && !this.upright && !arms) { this.wrist += (wrist - this.wrist) * Math.min(1, k * quick); this.held.quaternion.setFromEuler(E.set(this.wrist, 0, 0)).multiply(this.grip) }
      if (j.hips) j.hips.position.x += (this.rest.hips.x + slide * this.size - j.hips.position.x) * k
      // bows and staves stay upright whatever the arm is doing
      if (this.held && this.upright && !arms) { this.root.updateMatrixWorld(true); this.held.parent.getWorldQuaternion(Q2).invert(); this.root.getWorldQuaternion(Q); const aim = m === 'fight' && !s.moving, tilt = this.upright === 'bow' ? (aim ? 0 : 0.35) : 0.1 + (this.lean ?? 0) + 0.12 * w; Q2.multiply(Q).multiply(Q.setFromEuler(E.set(tilt, 0, this.upright === 'bow' && !aim ? 0.5 : 0))); this.held.quaternion.slerp(Q2, Math.min(1, dt * 20)); if (this.shaft) this.string(bow && !bow.off && bow.nock > 0.6 ? seg(bow.nock, 0.6, 1) : 0, !!bow && !bow.off && bow.nock > 0.88) } this.lean = 0
      if (this.cape) { const f = 1 + 0.35 * w + Math.sin(T * 5 + ph) * 0.12 * w; this.cape.scale.z += (f - this.cape.scale.z) * k }
    } else {
      const b = this.since('bite'), lunge = b < 0.45 ? Math.sin((b / 0.45) * Math.PI) : 0, wind = s.wind ? 1 : 0
      if (this.kind === 'beast') { this.set('legL', sw * 0.65, 0, 0, k); this.set('legR', -sw * 0.65, 0, 0, k); this.set('armL', -sw * 0.65, 0, 0, k); this.set('armR', sw * 0.65, 0, 0, k); this.set('head', idle * 0.06 - lunge * 0.5 - wind * 0.35, Math.sin(T * 0.7 + this.name.length) * 0.15 * (1 - w), 0, k); this.set('tail', 0, Math.sin(T * 3) * 0.25, 0, k); hy = Math.abs(Math.sin(ph)) * 0.05 * w; const f = Math.sin(T * 5) * 0.35; this.set('wingL', 0, 0, 0.25 + f, k); this.set('wingR', 0, 0, -0.25 - f, k); this.set('torso', -wind * 0.12, 0, 0, k) }
      if (this.kind === 'bug') { const a = Math.sin(ph) * 0.35 * w, c = Math.cos(ph) * 0.25 * w; this.set('legL', 0, a, Math.max(0, c), k); this.set('midL', 0, -a, Math.max(0, -c), k); this.set('armL', 0, a, Math.max(0, c), k); this.set('legR', 0, a, Math.min(0, c), k); this.set('midR', 0, -a, Math.min(0, -c), k); this.set('armR', 0, a, Math.min(0, c), k); this.set('head', -lunge * 0.4, Math.sin(T * 1.3) * 0.12, 0, k); this.set('clawL', -lunge * 0.8 - wind * 0.7, Math.sin(T * 2) * 0.1, 0, k); this.set('clawR', -lunge * 0.8 - wind * 0.7, -Math.sin(T * 2) * 0.1, 0, k); hy = idle * 0.02 + wind * 0.1 }
      if (this.kind === 'fly') { const f = Math.sin(T * 12) * 0.55; this.set('wingL', 0, 0, f, 1); this.set('wingR', 0, 0, -f, 1); hy = Math.sin(T * 2.2 + this.phase) * 0.12; this.set('torso', 0.15 * w - lunge * 0.4, 0, 0, k); this.set('head', idle * 0.05, 0, 0, k) }
      if (this.kind === 'biped') { this.set('legL', -sw * 0.6, 0, 0, k); this.set('legR', sw * 0.6, 0, 0, k); this.set('armL', sw * 0.5 - lunge * 1.6 - wind * 2.6, 0, 0.12, k); this.set('armR', -sw * 0.5 - lunge * 1.6 - wind * 2.6, 0, -0.12, k); this.set('torso', 0.05 + lunge * 0.3 - wind * 0.15, sw * 0.12, idle * 0.02, k); this.set('head', 0, Math.sin(T * 0.6 + this.phase * 0.01) * 0.2 * (1 - w), 0, k); hy = Math.abs(Math.sin(ph)) * 0.04 * w }
      this.body.position.z = lunge * 0.35
    }
    if (j.hips) j.hips.position.y += (this.rest.hips.y + hy - j.hips.position.y) * k
  }
  dispose() { this.root.removeFromParent(); for (const m of this.mats.values()) m.dispose() }
}
let shaftG, tipG, wood, iron, cordG, cordM
const V0 = new THREE.Vector3(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), HAND = 0.29, V5 = new THREE.Vector3(), V6 = new THREE.Vector3(), V7 = new THREE.Vector3(), V8 = new THREE.Vector3(), V9 = new THREE.Vector3(), MX = new THREE.Matrix4()
/** A single arrow lying along +Z, for bows and for the air. */
export function arrow(tip = '#c8ccd8') {
  shaftG ??= new THREE.CylinderGeometry(0.012, 0.012, 0.62, 4).rotateX(Math.PI / 2); tipG ??= new THREE.ConeGeometry(0.035, 0.12, 4).rotateX(Math.PI / 2).translate(0, 0, 0.36); wood ??= new THREE.MeshBasicMaterial({ color: '#c8a878' }); iron ??= {}
  const g = new THREE.Group(); g.add(new THREE.Mesh(shaftG, wood), new THREE.Mesh(tipG, (iron[tip] ??= new THREE.MeshBasicMaterial({ color: tip })))); return g
}
