// Red ground: the outline shows where a big attack will land, and the darker fill reaches the edge as it does.
import * as THREE from 'three'
import * as W from '../sim/world.js'
const paint = (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false, side: THREE.DoubleSide })
/** A flat shape facing +z, one unit across, or `len` long for a lane. */
const flat = (k) => k.shape === 'lane' ? new THREE.PlaneGeometry(k.r * 2, k.len).rotateX(-Math.PI / 2).translate(0, 0, k.len / 2) : new THREE.CircleGeometry(k.r, 40, k.shape === 'arc' ? -Math.PI / 2 - k.half : 0, k.shape === 'arc' ? k.half * 2 : Math.PI * 2).rotateX(-Math.PI / 2)
function edge(k) {
  const s = new THREE.Shape(), hole = (d) => { const p = d ? new THREE.Path() : s, r = k.r - d
    if (k.shape === 'lane') { p.moveTo(-r, -d); p.lineTo(r, -d); p.lineTo(r, d - k.len); p.lineTo(-r, d - k.len); p.closePath() }
    else if (k.shape === 'arc') { const o = d / Math.sin(Math.min(1.5, k.half)), h = k.half - d / k.r; p.moveTo(0, -o); p.absarc(0, 0, r, -Math.PI / 2 - h, -Math.PI / 2 + h, false); p.closePath() }
    else p.absarc(0, 0, r, 0, Math.PI * 2, false); return p }
  hole(0); s.holes.push(hole(0.09)); return new THREE.ShapeGeometry(s, 40).rotateX(-Math.PI / 2)
}
export function warning(k) {
  const g = new THREE.Group(), base = flat(k); g.add(new THREE.Mesh(base, paint('#ff3a2a', 0.3)), new THREE.Mesh(base, paint('#ff4a2a', 0.45)), new THREE.Mesh(edge(k), paint('#ffd0a0', 1))); g.renderOrder = 3; g.children.forEach((m, i) => (m.renderOrder = 3 + i)); return g
}
export function warn(g, k) {
  g.visible = k.t >= 0; const f = Math.min(1, Math.max(0.01, k.t / k.dur)); g.position.set(k.x, W.height(k.x, k.z) + 0.08, k.z); g.rotation.y = k.dir ?? 0
  if (k.shape === 'lane') g.children[1].scale.set(1, 1, f); else g.children[1].scale.setScalar(f)
}
