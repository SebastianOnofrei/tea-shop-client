// The drawn celadon bowl, seen from above. Shared by the loader, the brewing
// guide and the product gallery so the same object turns up everywhere.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`
const clamp = (v) => Math.min(1, Math.max(0, v))
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

// fine crackle, as on old celadon: a fixed web of slightly bent lines on the glaze
const crackle = (() => {
  const rand = seeded(77), lines = []
  for (let i = 0; i < 64; i++) {
    let a = rand() * Math.PI * 2, r = 0.8 + rand() * 0.17; const pts = [[a, r]]
    for (let s = 0; s < 4; s++) { a += (rand() - 0.5) * 0.22; r += (rand() - 0.5) * 0.09; pts.push([a, Math.min(0.975, Math.max(0.77, r))]) }
    lines.push(pts)
  }
  return lines
})()

export const makeLeaves = (count, seed = 11) => {
  const rand = seeded(seed)
  return Array.from({ length: count }, (_, i) => ({
    a: (i / count) * Math.PI * 2 + rand() * 0.9, r: 0.14 + rand() * 0.42, rot: rand() * 6.28,
    size: 0.3 + rand() * 0.16, turn: rand() > 0.5 ? 1 : -1, delay: rand() * 0.35, tone: rand(), drift: 0.4 + rand(),
  }))
}

// open: 0 = dry twist, 1 = leaf lying flat
function leafPath(ctx, x, y, size, rot, open, turn, tone, wet) {
  const steps = 18, curl = (1 - open) * 5.6 * turn + 0.5 * turn, width = size * (0.045 + 0.17 * open)
  let a = rot - curl / 2, px = x - Math.cos(rot) * size * 0.5, py = y - Math.sin(rot) * size * 0.5
  const spine = []
  for (let i = 0; i <= steps; i++) {
    const s = i / steps; a += (curl / steps) * (0.4 + 1.2 * s)
    px += Math.cos(a) * (size / steps); py += Math.sin(a) * (size / steps)
    spine.push([px, py, a, width * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.85)), 0.85) * (1 + 0.05 * Math.sin(s * 40) * open)])
  }
  const side = (sign) => spine.map(([sx, sy, sa, w]) => [sx - Math.sin(sa) * w * sign, sy + Math.cos(sa) * w * sign])
  const left = side(1), right = side(-1).reverse()
  const dry = [40, 52, 40], fresh = mix([58, 92, 52], [96, 126, 58], tone), body = mix(dry, fresh, open)
  const fill = (pts, colour) => { ctx.beginPath(); pts.forEach(([a_, b_], i) => (i ? ctx.lineTo(a_, b_) : ctx.moveTo(a_, b_))); ctx.closePath(); ctx.fillStyle = colour; ctx.fill() }
  const shade = 0.02 * size
  fill([...left, ...right].map(([a_, b_]) => [a_ + shade * 2, b_ + shade * 3]), 'rgba(20,24,8,.2)')
  fill([...left, ...right], rgb(body, wet))
  fill([...left, ...spine.map(([a_, b_]) => [a_, b_]).reverse()], 'rgba(255,255,220,.1)')
  ctx.beginPath(); spine.forEach(([a_, b_], i) => (i ? ctx.lineTo(a_, b_) : ctx.moveTo(a_, b_)))
  ctx.strokeStyle = `rgba(225,235,190,${0.12 + 0.28 * open})`; ctx.lineWidth = Math.max(0.6, size * 0.012); ctx.stroke()
}

/**
 * strength: 0 clear water, 1 as it should be, 2 badly over-steeped
 * fill: 0..1 how full; ripples: [{ x, y, age }] in bowl units, age 0..1
 */
export function drawBowl(ctx, w, h, { strength = 1, fill = 1, liquor = '#c3c25e', leaves = [], ripples = [], time = 0, radius = 0.42, shadow = true }) {
  const R = Math.min(w, h) * radius, cx = w / 2, cy = h / 2
  ctx.clearRect(0, 0, w, h); ctx.save(); ctx.translate(cx, cy)
  if (shadow) {
    const g = ctx.createRadialGradient(R * 0.05, R * 0.08, R * 0.88, R * 0.05, R * 0.08, R * 1.08)
    g.addColorStop(0, 'rgba(6,18,14,.42)'); g.addColorStop(1, 'rgba(6,18,14,0)'); ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(R * 0.05, R * 0.08, R * 1.08, 0, 7); ctx.fill()
  }
  const disc = (r, style) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = style; ctx.fill() }
  // rim and wall
  const rim = ctx.createLinearGradient(-R, -R, R, R); rim.addColorStop(0, '#e3ecdf'); rim.addColorStop(0.5, '#a9c2b1'); rim.addColorStop(1, '#7fa08e')
  disc(R, rim)
  const wall = ctx.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.2, 0, 0, R * 0.965)
  wall.addColorStop(0, '#dfe9dc'); wall.addColorStop(0.72, '#bcd2c1'); wall.addColorStop(0.9, '#93b3a1'); wall.addColorStop(1, '#c9dacb')
  disc(R * 0.965, wall)
  ctx.strokeStyle = 'rgba(46,84,70,.28)'; ctx.lineWidth = Math.max(0.5, R * 0.0035)
  ctx.beginPath(); crackle.forEach((line) => line.forEach(([a, r], i) => { const x = Math.cos(a) * r * R, y = Math.sin(a) * r * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) })); ctx.stroke()

  // the liquor: clear, then its own colour, then brown and heavy
  const L = R * 0.8 * (0.25 + 0.75 * clamp(fill)), ideal = hex(liquor), over = mix(ideal, [74, 40, 16], 0.72)
  const s = clamp(strength), o = clamp(strength - 1)
  const tint = mix(mix([206, 222, 206], ideal, Math.pow(s, 0.8)), over, o)
  if (fill > 0.001) {
    const liquid = ctx.createRadialGradient(-L * 0.18, -L * 0.2, L * 0.05, 0, 0, L)
    liquid.addColorStop(0, rgb(mix(tint, [255, 255, 235], 0.2))); liquid.addColorStop(0.7, rgb(tint)); liquid.addColorStop(0.95, rgb(mix(tint, [60, 50, 20], 0.2 + 0.14 * s))); liquid.addColorStop(1, rgb(mix(tint, [255, 255, 235], 0.35)))
    disc(L, liquid)
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, L * 0.985, 0, 7); ctx.clip()
    for (const leaf of leaves) {
      const open = clamp((s - leaf.delay) / (1 - leaf.delay)), eased = open * open * (3 - 2 * open)
      const a = leaf.a + 0.05 * Math.sin(time * 0.3 * leaf.drift + leaf.a * 3), r = leaf.r * L + 0.01 * L * Math.sin(time * 0.5 + leaf.a)
      leafPath(ctx, Math.cos(a) * r, Math.sin(a) * r, leaf.size * L * (0.72 + 0.5 * eased), leaf.rot + 0.06 * Math.sin(time * 0.4 * leaf.drift), eased, leaf.turn, leaf.tone, 0.94)
    }
    if (leaves.length) { ctx.fillStyle = rgb(tint, 0.16 + 0.34 * o); ctx.fillRect(-L, -L, 2 * L, 2 * L) }
    for (const { x, y, age } of ripples) {
      for (let k = 0; k < 3; k++) {
        const g = age - k * 0.1; if (g <= 0) continue
        ctx.beginPath(); ctx.arc(x * L, y * L, g * L * 1.15, 0, 7); ctx.strokeStyle = `rgba(255,255,240,${0.55 * (1 - age) / (k + 1)})`; ctx.lineWidth = R * 0.012 * (1 - age * 0.6); ctx.stroke()
      }
    }
    ctx.restore()
    // window light on the surface
    ctx.save(); ctx.rotate(-0.7); ctx.beginPath(); ctx.ellipse(0, -L * 0.8, L * 0.34, L * 0.055, 0, 0, 7); ctx.fillStyle = 'rgba(255,255,246,.42)'; ctx.filter = 'blur(2px)'; ctx.fill(); ctx.restore()
  }
  ctx.restore()
}

// fit a canvas to its box at device resolution and return css-pixel sizes
export function fitCanvas(canvas, cap = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, cap), { clientWidth: w, clientHeight: h } = canvas
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { ctx, w, h }
}
