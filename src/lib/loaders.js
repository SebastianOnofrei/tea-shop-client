// Ten loaders. Each is a pure drawing: draw(ctx, w, h, p, t) where p is real
// progress (0..1) and t is seconds. Pick one in src/config/brand.js (`loader`).
import { brand } from '../config/brand.js'
import { drawBowl, makeLeaves } from './teaBowl.js'

const INK = '#170c0a', RED = '#8e1b17', GOLD = '#c99b45', PALE = '#f0d898', PAPER = '#f1e6d0', TAU = Math.PI * 2
const clamp = (v) => Math.min(1, Math.max(0, v))
const ease = (v) => { const x = clamp(v); return x * x * (3 - 2 * x) }
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const path = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))) }
const linear = (ctx, x0, y0, x1, y1, ...stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g }

/* ---- 1. gate: nine rows of studs, as on the doors of the Forbidden City */
let studs = null
const stud = (lit) => {
  if (!studs) {
    studs = [0, 1].map((on) => {
      const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d')
      const shadow = x.createRadialGradient(52, 58, 20, 52, 58, 44); shadow.addColorStop(0, 'rgba(30,2,0,.6)'); shadow.addColorStop(1, 'rgba(30,2,0,0)'); x.fillStyle = shadow; x.fillRect(0, 0, 96, 96)
      const g = x.createRadialGradient(36, 32, 2, 46, 46, 34)
      ;(on ? ['#fff3c9', '#e9c267', '#b17d2b', '#5e3a10'] : ['#b43a2c', '#941d18', '#6d120f', '#430908']).forEach((s, i) => g.addColorStop([0, 0.32, 0.74, 1][i], s))
      x.fillStyle = g; x.beginPath(); x.arc(46, 46, 32, 0, TAU); x.fill(); return c
    })
  }
  return studs[lit ? 1 : 0]
}
/** Both doors across w, or one of them when side is 'left' / 'right'. */
export function drawDoors(ctx, w, h, p = 1, side) {
  const leaves = side ? [side] : ['left', 'right'], lw = side ? w : w / 2
  const gap = h / 9.6, cols = Math.max(2, Math.min(9, Math.floor((lw * 0.84) / gap))), step = Math.min(gap * 1.15, (lw * 0.84) / cols), size = Math.min(gap, step) * 0.66
  for (const leaf of leaves) {
    const left = leaf === 'left'
    ctx.save(); if (!side && !left) ctx.translate(lw, 0)
    ctx.fillStyle = linear(ctx, 0, 0, lw, 0, ...(left ? ['#6b100e', '#96201a', '#8a1a16'] : ['#8a1a16', '#96201a', '#6b100e'])); ctx.fillRect(0, 0, lw + 1, h)
    ctx.fillStyle = linear(ctx, 0, 0, 0, h, 'rgba(23,6,4,.5)', 'rgba(23,6,4,0)', 'rgba(23,6,4,.55)'); ctx.fillRect(0, 0, lw + 1, h)
    ctx.fillStyle = 'rgba(40,4,2,.3)'; for (let i = 1; i < 6; i++) ctx.fillRect((lw * i) / 6, 0, 1, h)
    // gilt edge where the doors meet
    ctx.fillStyle = linear(ctx, 0, 0, 0, h, '#7d5520', PALE, '#a87832', PALE, '#7d5520'); ctx.fillRect(left ? lw - 5 : 0, 0, 5, h)
    for (let r = 0; r < 9; r++) for (let c = 0; c < cols; c++) {
      const x = left ? lw - lw * 0.11 - (c + 0.5) * step : lw * 0.11 + (c + 0.5) * step, y = h / 2 + (r - 4) * gap
      if (r === 4 && c === 0) { knocker(ctx, x, y, gap * 0.47); continue }
      const order = ((8 - r) * cols + c) / (9 * cols)
      const on = clamp((p * 1.08 - order) * 14)
      ctx.drawImage(stud(false), x - size / 2, y - size / 2, size, size)
      if (on > 0) { const s = size * (1 + 0.35 * Math.sin(Math.PI * on)); ctx.globalAlpha = on; ctx.drawImage(stud(true), x - s / 2, y - s / 2, s, s); ctx.globalAlpha = 1 }
    }
    ctx.restore()
  }
}
function knocker(ctx, x, y, r) {
  ctx.fillStyle = linear(ctx, x - r, y - r, x + r, y + r, '#fbe7ab', '#c08c36', '#68420f'); ctx.beginPath()
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU, q = r * (0.9 + 0.08 * Math.cos(a * 8)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } ctx.fill()
  ctx.strokeStyle = '#5b380c'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(x, y, r * 0.66, 0, TAU); ctx.stroke()
  ctx.lineWidth = r * 0.17; ctx.strokeStyle = 'rgba(40,6,2,.5)'; ctx.beginPath(); ctx.arc(x + r * 0.05, y + r * 0.53, r * 0.56, 0, TAU); ctx.stroke()
  ctx.strokeStyle = linear(ctx, x - r, y, x + r, y + r, '#ffefbd', '#b9832f', '#f0cf80'); ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(x, y + r * 0.48, r * 0.56, 0, TAU); ctx.stroke()
  ctx.fillStyle = PALE; ctx.beginPath(); ctx.arc(x, y - r * 0.08, r * 0.2, 0, TAU); ctx.fill()
}

/* ---- 2. steep: drops land in a celadon bowl; each is a ripple, and the leaves open */
const bowlLeaves = makeLeaves(5, 23), FIRST = 0.15, EVERY = 0.62, FALL = 0.42, RING = 1.3
function steep(ctx, w, h, p, t) {
  const ripples = [], drops = []
  for (let k = Math.max(0, Math.floor((t - FIRST - FALL - RING) / EVERY)); FIRST + k * EVERY <= t; k++) {
    const r = seeded(k * 97 + 13); r(); const at = { x: (r() - 0.5) * 0.7, y: (r() - 0.5) * 0.7 }, age = t - FIRST - k * EVERY
    if (age < FALL) drops.push({ ...at, t: age / FALL }); else if (age < FALL + RING) ripples.push({ ...at, age: (age - FALL) / RING })
  }
  drawBowl(ctx, w, h, { strength: p, fill: 0.35 + 0.65 * p, leaves: bowlLeaves, ripples, time: t, liquor: '#c9bd58', radius: 0.44 })
  if (p > 0.96) return
  // drops fall away from the eye, towards the surface
  const L = Math.min(w, h) * 0.44 * 0.8
  for (const d of drops) {
    const s = (1 - d.t) ** 2, r = 3 + s * 26, x = w / 2 + d.x * L * (1 + s), y = h / 2 + d.y * L * (1 + s)
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = `rgba(226,236,214,${0.85 - s * 0.6})`; ctx.fill()
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill()
  }
}

/* ---- 3. seal: cinnabar paste rises through the carved name */
function seal(ctx, w, h, p, t) {
  const chars = [...brand.hanzi], s = Math.min(w / 1.5, h / (chars.length * 0.95 + 0.5)) * 0.62, W = s * 1.3, H = s * chars.length * 1.06 + s * 0.24, x = (w - W) / 2, y = (h - H) / 2
  const letters = (fill) => { ctx.font = `600 ${s}px 'Shippori Mincho', serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; chars.forEach((c, i) => { ctx[fill ? 'fillText' : 'strokeText'](c, w / 2, y + s * 0.66 + i * s * 1.06) }) }
  ctx.strokeStyle = 'rgba(201,155,69,.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, W, H); letters(false)
  const level = y + H * (1 - p * 1.06) + 2
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 9, y + H + 9)
  for (let i = 0; i <= 30; i++) { const q = i / 30; ctx.lineTo(x - 9 + (W + 18) * q, level + Math.sin(q * 9 + t * 2.4) * 5 * (1 - p)) }
  ctx.lineTo(x + W + 9, y + H + 9); ctx.clip()
  ctx.fillStyle = '#c02a1d'; ctx.beginPath(); ctx.roundRect(x - 5, y - 5, W + 10, H + 10, 7); ctx.fill()
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2.4; ctx.strokeRect(x + 4, y + 4, W - 8, H - 8); ctx.fillStyle = PAPER; letters(true); ctx.restore()
}

/* ---- 4. moon: from new to full behind drifting clouds */
function cloud(ctx, x, y, s, a) {
  ctx.strokeStyle = `rgba(201,155,69,${a})`; ctx.lineWidth = s * 0.055; ctx.lineCap = 'round'; ctx.beginPath()
  ctx.moveTo(x - s * 1.5, y + s * 0.34); ctx.lineTo(x + s * 1.2, y + s * 0.34)
  for (const [cx, r, dir] of [[-0.55, 0.3, 1], [0.1, 0.44, -1], [0.72, 0.26, 1]]) for (let i = 0; i <= 26; i++) { const q = i / 26, ang = Math.PI + q * Math.PI * 2.6 * dir * (dir > 0 ? 1 : -1), rr = s * r * (1 - q * 0.72), px = x + cx * s + Math.cos(ang) * rr, py = y + s * (0.34 - r) + Math.sin(ang) * rr + s * 0.02; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py) }
  ctx.stroke()
}
function moon(ctx, w, h, p, t) {
  const R = Math.min(w, h) * 0.3, x = w / 2, y = h / 2
  const glow = ctx.createRadialGradient(x, y, R * 0.8, x, y, R * 1.6); glow.addColorStop(0, `rgba(240,216,152,${0.3 * p})`); glow.addColorStop(1, 'rgba(240,216,152,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#2a1512'; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill()
  const k = Math.cos(Math.PI * clamp(p)), g = ctx.createRadialGradient(x + R * 0.3, y - R * 0.3, R * 0.1, x, y, R); g.addColorStop(0, '#fff6d9'); g.addColorStop(1, '#e2b865'); ctx.fillStyle = g
  ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, Math.PI / 2); ctx.ellipse(x, y, Math.abs(k) * R, R, 0, Math.PI / 2, -Math.PI / 2, k > 0); ctx.fill()
  const d = Math.sin(t * 0.5) * R * 0.14
  cloud(ctx, x - R * 0.85 + d, y + R * 0.55, R * 0.42, 1); cloud(ctx, x + R * 0.95 - d, y - R * 0.3, R * 0.3, 0.8); cloud(ctx, x + R * 0.5 + d * 0.6, y + R * 0.95, R * 0.34, 0.9)
}

/* ---- 5. scroll: a landscape unrolls */
let painting = null
function scroll(ctx, w, h, p) {
  if (!painting) { painting = new Image(); painting.src = '/media/art/mountains-s.webp' }
  const H = Math.min(h * 0.5, w * 0.46), open = w * (0.05 + 0.83 * ease(p)), x = (w - open) / 2, y = (h - H) / 2, rod = w * 0.032
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, open, H); ctx.clip(); ctx.fillStyle = '#d9bd83'; ctx.fillRect(x, y, open, H)
  if (painting.complete && painting.naturalWidth) { const ih = H * 0.82, iw = (ih * painting.width) / painting.height; ctx.drawImage(painting, (w - Math.max(iw, w * 0.88)) / 2, y + H * 0.09, Math.max(iw, w * 0.88), ih) }
  ctx.restore()
  for (const rx of [x, x + open]) {
    ctx.fillStyle = linear(ctx, rx - rod / 2, 0, rx + rod / 2, 0, '#2a0806', '#a52d23', '#3a0b08'); ctx.fillRect(rx - rod / 2, y - H * 0.06, rod, H * 1.12)
    ctx.fillStyle = linear(ctx, rx - rod / 2, 0, rx + rod / 2, 0, '#7d5520', PALE, '#7d5520'); ctx.fillRect(rx - rod * 0.38, y - H * 0.13, rod * 0.76, H * 0.07); ctx.fillRect(rx - rod * 0.38, y + H * 1.06, rod * 0.76, H * 0.07)
  }
}

/* ---- 6. incense: the old way to measure time */
function incense(ctx, w, h, p, t) {
  const x = w / 2, base = h * 0.76, full = h * 0.5, top = base - full * (1 - 0.86 * p)
  ctx.lineCap = 'round'
  for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, a = q * q * w * 0.13; ctx.lineTo(x + Math.sin(q * 7 - t * 1.5 + k * 0.8) * a + Math.sin(q * 3 - t * 0.7 + k) * a * 0.6, top - q * h * 0.42) } ctx.strokeStyle = linear(ctx, 0, top, 0, top - h * 0.42, `rgba(241,230,208,${0.42 - k * 0.1})`, 'rgba(241,230,208,0)'); ctx.lineWidth = 1.4 + k * 2; ctx.stroke() }
  ctx.strokeStyle = '#a8672f'; ctx.lineWidth = w * 0.011; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, top); ctx.stroke()
  const g = ctx.createRadialGradient(x, top, 0, x, top, w * 0.07); g.addColorStop(0, `rgba(255,120,40,${0.75 + 0.2 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - w * 0.07, top - w * 0.07, w * 0.14, w * 0.14)
  ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(x, top, w * 0.008, 0, TAU); ctx.fill()
  // bronze tripod burner
  const B = w * 0.17; ctx.fillStyle = linear(ctx, x - B, 0, x + B, 0, '#5e3a10', '#d9ab55', '#8a5c1f', '#4a2c0a')
  ctx.beginPath(); ctx.moveTo(x - B, base); ctx.bezierCurveTo(x - B * 1.15, base + B * 0.9, x + B * 1.15, base + B * 0.9, x + B, base); ctx.closePath(); ctx.fill()
  ctx.fillRect(x - B * 1.14, base - B * 0.1, B * 2.28, B * 0.16)
  for (const s of [-0.58, 0, 0.58]) { ctx.beginPath(); ctx.moveTo(x + s * B - B * 0.1, base + B * 0.5); ctx.lineTo(x + s * B + B * 0.1, base + B * 0.5); ctx.lineTo(x + s * B * 1.15, base + B * 1.02); ctx.fill() }
}

/* ---- 7. pour: one high, steady stream */
function pour(ctx, w, h, p, t) {
  const x = w / 2, y = h * 0.5, T = w * 0.25, B = w * 0.1, H = h * 0.27, cup = () => { ctx.beginPath(); ctx.moveTo(x - T, y); ctx.bezierCurveTo(x - T * 0.96, y + H * 0.7, x - B * 1.5, y + H * 0.96, x - B, y + H); ctx.lineTo(x + B, y + H); ctx.bezierCurveTo(x + B * 1.5, y + H * 0.96, x + T * 0.96, y + H * 0.7, x + T, y) }
  const level = y + H * (0.98 - 0.84 * p), flow = clamp((1 - p) * 22)
  ctx.save(); cup(); ctx.clip(); ctx.fillStyle = linear(ctx, 0, level, 0, y + H, '#dc9c3e', '#9c5117'); ctx.beginPath(); ctx.moveTo(x - T, y + H)
  for (let i = 0; i <= 40; i++) { const q = i / 40 - 0.5; ctx.lineTo(x + q * 2 * T, level + Math.cos(q * 26 - t * 9) * 3.4 * flow * Math.exp(-q * q * 9)) } ctx.lineTo(x + T, y + H); ctx.fill(); ctx.restore()
  if (flow > 0) { ctx.fillStyle = linear(ctx, 0, 0, 0, level, 'rgba(220,156,62,0)', '#dc9c3e', '#eebd6a'); ctx.beginPath(); for (let i = 0; i <= 30; i++) ctx.lineTo(x - (w * 0.012 * (1 - i / 60) + Math.sin(i * 0.7 - t * 14) * 0.8) * flow, (level * i) / 30); for (let i = 30; i >= 0; i--) ctx.lineTo(x + (w * 0.012 * (1 - i / 60) + Math.sin(i * 0.8 - t * 13) * 0.8) * flow, (level * i) / 30); ctx.fill() }
  cup(); ctx.strokeStyle = PALE; ctx.lineWidth = 2.2; ctx.stroke(); ctx.fillStyle = 'rgba(255,246,222,.1)'; ctx.fill()
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(x, y, T, T * 0.09, 0, 0, TAU); ctx.stroke(); ctx.strokeRect(x - B * 0.9, y + H, B * 1.8, h * 0.018)
  ctx.beginPath(); ctx.ellipse(x, y + H + h * 0.055, T * 1.12, T * 0.12, 0, 0, TAU); ctx.stroke()
}

/* ---- 8. bamboo: grows joint by joint */
function bamboo(ctx, w, h, p, t) {
  const stalks = [[0.5, 0.032, 7, 0], [0.33, 0.02, 6, 0.16], [0.66, 0.023, 6, 0.1]]
  for (const [sx, sw, joints, delay] of stalks) {
    const grown = ease((p - delay) / (1 - delay)) * joints, W = w * sw, seg = (h * 0.84) / joints, lean = (j) => Math.sin(t * 0.7 + sx * 9) * j * j * 0.12 + (sx - 0.5) * j * w * 0.016
    for (let j = 0; j < joints; j++) {
      const k = clamp(grown - j); if (!k) break
      const x = w * sx + lean(j), x2 = w * sx + lean(j + k), y = h * 0.94 - j * seg, y2 = y - seg * k * 0.96
      ctx.fillStyle = linear(ctx, x - W, 0, x + W, 0, '#6b4a17', '#e0b762', '#7d5520'); path(ctx, [[x - W, y], [x + W, y], [x2 + W * 0.94, y2], [x2 - W * 0.94, y2]]); ctx.fill()
      ctx.fillStyle = INK; ctx.fillRect(x - W, y - 1.5, W * 2, 2.5)
      if (j > 1 && k > 0.5) for (let n = 0; n < 4; n++) { const dir = (j + n) % 2 ? 1 : -1, a = (dir > 0 ? 0 : Math.PI) + dir * (0.1 + n * 0.28 + 0.07 * Math.sin(t * 1.3 + n + j)), L = w * 0.12 * ease((k - 0.5) * 2) * (1 - n * 0.12), q = L * 0.12, c = Math.cos(a), s = Math.sin(a); ctx.fillStyle = n % 2 ? '#a9803a' : '#d6ab57'; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.quadraticCurveTo(x2 + c * L * 0.35 - s * q * 2, y2 + s * L * 0.35 + c * q * 2, x2 + c * L, y2 + s * L); ctx.quadraticCurveTo(x2 + c * L * 0.35 + s * q * 2, y2 + s * L * 0.35 - c * q * 2, x2, y2); ctx.fill() }
    }
  }
}

/* ---- 9. mountains: peaks rise in a moon gate, then the sun */
function mountains(ctx, w, h, p, t) {
  const R = Math.min(w, h) * 0.4, x = w / 2, y = h / 2
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip(); ctx.fillStyle = linear(ctx, 0, y - R, 0, y + R, '#e9d3a0', '#f6ecd6'); ctx.fillRect(x - R, y - R, R * 2, R * 2)
  const sun = ease((p - 0.25) / 0.75); ctx.fillStyle = '#c02a1d'; ctx.beginPath(); ctx.arc(x + R * 0.3, y + R * (0.5 - 0.95 * sun), R * 0.2, 0, TAU); ctx.fill()
  for (let l = 0; l < 4; l++) {
    const up = ease(p * 1.9 - l * 0.22), peak = (q) => Math.exp(-((q - [-0.35, 0.45, -0.1, 0.25][l]) ** 2) * [9, 11, 5, 3][l]) * [0.95, 0.66, 0.5, 0.26][l] + 0.045 * Math.sin(q * 11 + l * 2) + 0.022 * Math.sin(q * 27 + l)
    ctx.fillStyle = linear(ctx, 0, y - R * 0.5, 0, y + R, ['#b08a68', '#8a5544', '#5c2620', '#2a0f0c'][l], ['#ecdcb9', '#dcc096', '#8d4b3b', INK][l]); ctx.beginPath(); ctx.moveTo(x - R, y + R)
    for (let i = 0; i <= 90; i++) { const q = (i / 90) * 2 - 1; ctx.lineTo(x + q * R, y + R * (0.28 + l * 0.17) - peak(q + Math.sin(t * 0.15) * 0.02 * l) * R * up + (1 - up) * R) } ctx.lineTo(x + R, y + R); ctx.fill()
  }
  ctx.restore(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R + 5, 0, TAU); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, R + 13, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke()
}

/* ---- 10. lattice: a cracked-ice window, one bar at a time */
const bars = (() => {
  const rand = seeded(4243), out = []
  const split = (poly, depth) => {
    const area = Math.abs(poly.reduce((s, [a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; return s + a * d - c * b }, 0) / 2)
    if (depth > 6 || area < 0.085) return
    const edges = poly.map((v, i) => [i, Math.hypot(v[0] - poly[(i + 1) % poly.length][0], v[1] - poly[(i + 1) % poly.length][1])]).sort((a, b) => b[1] - a[1])
    const [i, j] = [edges[0][0], edges[1][0]].sort((a, b) => a - b), at = (k) => { const q = 0.34 + rand() * 0.32, a = poly[k], b = poly[(k + 1) % poly.length]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q] }
    const A = at(i), B = at(j); out.push([A, B, depth])
    split([A, ...poly.slice(i + 1, j + 1), B], depth + 1); split([B, ...poly.slice(j + 1), ...poly.slice(0, i + 1), A], depth + 1)
  }
  split([[-1, -1], [1, -1], [1, 1], [-1, 1]], 0); return out.sort((a, b) => a[2] - b[2])
})()
function lattice(ctx, w, h, p, t) {
  const S = Math.min(w, h) * 0.37, x = w / 2, y = h / 2, glow = ctx.createRadialGradient(x, y, 0, x, y, S * 1.3); glow.addColorStop(0, `rgba(222,120,46,${(0.62 + 0.05 * Math.sin(t * 2)) * p})`); glow.addColorStop(1, `rgba(142,27,23,${0.5 * p})`)
  ctx.fillStyle = glow; ctx.fillRect(x - S, y - S, S * 2, S * 2); ctx.lineCap = 'round'; ctx.strokeStyle = linear(ctx, x - S, y - S, x + S, y + S, PALE, '#b07d30', PALE); ctx.lineWidth = S * 0.026; ctx.beginPath()
  bars.forEach(([a, b], i) => { const k = ease((p * 1.25 - (i / bars.length) * 1.02) * 5); if (!k) return; ctx.moveTo(x + a[0] * S, y + a[1] * S); ctx.lineTo(x + (a[0] + (b[0] - a[0]) * k) * S, y + (a[1] + (b[1] - a[1]) * k) * S) }); ctx.stroke()
  ctx.lineWidth = S * 0.05; ctx.strokeRect(x - S, y - S, S * 2, S * 2); ctx.lineWidth = 1.2; ctx.strokeRect(x - S * 1.07, y - S * 1.07, S * 2.14, S * 2.14)
}

export const loaders = {
  gate: { glyph: '門', name: 'Palace gate', note: 'Gold studs light up row by row, then the gates swing open.', draw: (ctx, w, h, p) => drawDoors(ctx, w, h, p), full: true },
  steep: { glyph: '泡', name: 'Steeping bowl', note: 'Drops fall, the leaves open and the tea deepens. The first loader.', draw: steep, sinks: true },
  seal: { glyph: '印', name: 'Imperial seal', note: 'Cinnabar rises through your carved name.', draw: seal },
  moon: { glyph: '月', name: 'Full moon', note: 'A new moon grows full behind gold clouds.', draw: moon },
  scroll: { glyph: '卷', name: 'Handscroll', note: 'A Song landscape unrolls between lacquer rods.', draw: scroll },
  incense: { glyph: '香', name: 'Incense clock', note: 'One stick burns down, the old way to measure time.', draw: incense },
  pour: { glyph: '注', name: 'High pour', note: 'A steady stream fills the cup.', draw: pour },
  bamboo: { glyph: '竹', name: 'Gold bamboo', note: 'Three stalks grow joint by joint.', draw: bamboo },
  mountains: { glyph: '山', name: 'Mountains and sun', note: 'Peaks rise inside a moon gate, then a red sun.', draw: mountains },
  lattice: { glyph: '窗', name: 'Cracked-ice window', note: 'A palace lattice draws itself over warm light.', draw: lattice },
}

// On /studio (development only) you can try another one; that choice is remembered here.
export const STUDIO_KEY = 'tea-shop.studio.loader.2'
export const activeLoader = () => {
  let chosen = null
  if (import.meta.env.DEV) { try { chosen = localStorage.getItem(STUDIO_KEY) } catch { /* private mode */ } }
  return loaders[chosen] ? chosen : loaders[brand.loader] ? brand.loader : 'steep'
}
export const lacquer = { INK, RED, GOLD, PALE, PAPER }
