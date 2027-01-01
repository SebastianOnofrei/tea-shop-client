import { useEffect, useRef } from 'react'
import { fitCanvas } from '../lib/teaBowl.js'
import { prefersReduced } from '../lib/motion.js'

/** Soft steam above the bowl. level.current (0..1) sets how much rises. */
export default function Steam({ level }) {
  const ref = useRef(null)
  useEffect(() => {
    if (prefersReduced()) return
    const canvas = ref.current; let raf = 0, visible = false, last = 0
    const puff = (age = 0) => ({ x: (Math.random() - 0.5) * 0.5, age, life: 4 + Math.random() * 3, seed: Math.random() * 9, size: 0.12 + Math.random() * 0.12 })
    const puffs = Array.from({ length: 16 }, () => puff(Math.random() * 6))
    const sprite = document.createElement('canvas'); sprite.width = sprite.height = 128
    const s = sprite.getContext('2d'), g = s.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(240,226,204,.34)'); g.addColorStop(0.5, 'rgba(240,226,204,.11)'); g.addColorStop(1, 'rgba(240,226,204,0)'); s.fillStyle = g; s.fillRect(0, 0, 128, 128)
    const frame = (now) => {
      raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!visible) return
      const { ctx, w, h } = fitCanvas(canvas, 1); ctx.clearRect(0, 0, w, h)
      puffs.forEach((p, i) => {
        p.age += dt; if (p.age > p.life) puffs[i] = puff()
        const k = p.age / p.life, size = (p.size + k * 0.3) * w
        const x = w * (0.5 + p.x * (1 - k * 0.3) + 0.09 * Math.sin(p.seed + k * 5 + now / 2600)), y = h * (0.98 - k * 0.95)
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k)) * (0.15 + 0.85 * level.current); ctx.drawImage(sprite, x - size / 2, y - size * 0.8, size, size * 1.6)
      })
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(canvas)
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [level])
  return <canvas ref={ref} className="steam" aria-hidden="true" />
}
