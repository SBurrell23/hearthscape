// The shapes that turn red on the ground before a creature's big attack lands. Shared by the game, its bot and the view.
/** Is a spot inside a warning, or within `pad` of it? A mark still on its way (t below 0) harms nobody. */
export function inMark(k, x, z, pad = 0) {
  if (k.t < 0) return false; const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz)
  if (k.shape === 'lane') { const s = Math.sin(k.dir), c = Math.cos(k.dir), on = dx * s + dz * c; return on > -pad && on < k.len + pad && Math.abs(dx * c - dz * s) < k.r + pad }
  if (k.shape === 'arc') { if (d > k.r + pad) return false; const a = Math.atan2(dx, dz) - k.dir; return d < pad || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < k.half + pad / Math.max(0.5, d) }
  return d < k.r + pad
}
/** The nearest spot clear of every warning, or null. */
export function wayOut(marks, x, z, blocked) {
  for (let r = 0.6; r < 7; r += 0.5) for (let i = 0; i < 16; i++) { const a = i * 0.3927 + r, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (!blocked(u, v) && !marks.some((k) => inMark(k, u, v, 0.4))) return [u, v] } return null
}
