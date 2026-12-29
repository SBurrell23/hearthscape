// The companion at your heels. It walks where you walked, so it never gets stuck behind a wall, and stops a step or two short.
import * as W from '../sim/world.js'
import { Rig } from './rig.js'
const HOP = { pet2: 0.05, pet3: 0.2, pet6: 0.03 }, NEAR = 1.35, FAR = 1.9
export class Pet {
  constructor(scene) { this.scene = scene; this.id = null; this.x = this.z = 0; this.trail = []; this.dir = 0; this.go = false; this.hop = 0 }
  /** A spot behind the hero with room to stand. */
  beside(p) { this.trail = []; for (const a of [2.5, -2.5, 3.14, 1.6, -1.6, 0]) { const x = p.x + Math.sin(p.dir + a) * NEAR, z = p.z + Math.cos(p.dir + a) * NEAR; if (!W.isBlocked(x, z)) { this.x = x; this.z = z; return } } this.x = p.x; this.z = p.z }
  update(dt, p, id, speed, yaw) {
    if (id !== this.id) { this.rig?.dispose(); this.rig = null; this.id = id; if (id) { this.rig = new Rig(id); this.scene.add(this.rig.root); this.beside(p); this.dir = p.dir; this.fresh = true } }
    if (!id) return; let d = Math.hypot(p.x - this.x, p.z - this.z); if (d > 11) { this.beside(p); this.fresh = true; d = NEAR }
    const last = this.trail.at(-1); if (!last || Math.hypot(last[0] - p.x, last[1] - p.z) > 0.3) this.trail.push([p.x, p.z]); if (d > FAR) this.go = true; else if (d < NEAR) { this.go = false; this.trail.splice(0, this.trail.length - 1) }
    if (this.go) { let step = Math.min(speed * 1.6, speed * (0.55 + 0.3 * d)) * dt; while (step > 0 && this.trail.length) { const [x, z] = this.trail[0], L = Math.hypot(x - this.x, z - this.z); if (L > 0.02) this.want = Math.atan2(x - this.x, z - this.z); if (L <= step) { this.x = x; this.z = z; step -= L; this.trail.shift() } else { this.x += ((x - this.x) / L) * step; this.z += ((z - this.z) / L) * step; step = 0 } } } else if (d < 0.55) { const a = d > 0.05 ? Math.atan2(this.x - p.x, this.z - p.z) : p.dir + 2.5, x = this.x + Math.sin(a) * dt * 2, z = this.z + Math.cos(a) * dt * 2; if (!W.isBlocked(x, z)) { this.x = x; this.z = z } } else this.want = Math.atan2(p.x - this.x, p.z - this.z)
    // standing still straight behind or in front of the hero it could not be seen: it steps out to one side
    let step = false; if (!this.go && !p.moving) { const c = Math.cos(yaw), s = -Math.sin(yaw), off = (this.x - p.x) * c + (this.z - p.z) * s; this.side ??= off < 0 ? -1 : 1; if (off * this.side < 0.95) { const x = this.x + c * this.side * dt * 1.7, z = this.z + s * this.side * dt * 1.7; if (W.isBlocked(x, z)) { if (!this.turned) { this.turned = true; this.side *= -1 } } else { this.x = x; this.z = z; step = true; this.want = Math.atan2(c * this.side, s * this.side) } } } else { this.side = null; this.turned = false }
    const walk = this.go || step
    this.dir += Math.atan2(Math.sin(this.want - this.dir), Math.cos(this.want - this.dir)) * Math.min(1, dt * 9); this.hop += dt * 11; const R = this.rig.root, h = walk ? Math.abs(Math.sin(this.hop)) : 0; R.position.set(this.x, W.height(this.x, this.z) + h * (HOP[id] ?? 0), this.z); R.rotation.y = this.dir; R.rotation.z = id === 'pet6' && walk ? Math.sin(this.hop) * 0.13 : 0
    this.rig.update(dt, { moving: walk, speed: step ? 0.9 : 1.3, mode: 'idle', t: 0 }); if (this.fresh) { this.fresh = false; return true }
  }
}
