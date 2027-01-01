import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl'
import { vertex, fragment, FILM_LENGTH } from './shader.js'

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src
})
const small = () => Math.min(window.innerWidth, window.innerHeight) < 600
// asked once, so OGL never logs an error on machines without WebGL2
let supported
export function canPlayFilm() {
  if (supported === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = Boolean(gl); gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}
export const filmPlates = () => ['finches-silk', 'trees-silk', 'mountains-silk', 'bowl-top'].map((n) => `/media/art/${n}${small() ? '-s' : ''}.webp`)

/**
 * Draws the film. Renders nothing (leaving the poster visible) if WebGL2 is missing.
 * controls.current gets { time, seek(seconds) }. Pauses itself when off screen.
 */
export default function FilmCanvas({ playing, cinema, controls, onTime, onReady }) {
  const canvasRef = useRef(null)
  const live = useRef({})
  useEffect(() => { live.current = { playing, cinema, onTime, onReady } })

  useEffect(() => {
    if (!canPlayFilm()) return
    const canvas = canvasRef.current
    let renderer
    try {
      renderer = new Renderer({ canvas, webgl: 2, alpha: false, antialias: false, powerPreference: 'low-power' })
      if (!renderer.isWebgl2) return
    } catch { return }
    const gl = renderer.gl
    let raf = 0, disposed = false, visible = true, last = 0, time = 0, clock = 0
    let scale = Math.min(window.devicePixelRatio, 1.25), slow = 0, frames = 0
    let program, mesh, lift = 0.17
    const pointer = { x: 0.5, y: 0.5, s: 0, tx: 0.5, ty: 0.5, ts: 0 }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas.parentElement
      if (!w || !h) return
      renderer.dpr = scale; renderer.setSize(w, h)
      if (program) program.uniforms.uAspect.value = w / h
    }
    const draw = () => {
      const u = program.uniforms
      u.uTime.value = time; lift += ((live.current.cinema ? 0 : 0.17) - lift) * 0.06; u.uLift.value = lift; u.uClock.value = clock; u.uPointer.value = [pointer.x, pointer.y, pointer.s]
      renderer.render({ scene: mesh })
    }
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible || !program) { last = now; return }
      const raw = (now - last) / 1000; last = now
      if (!live.current.playing) return
      const dt = Math.min(raw, 0.05)
      // step the resolution down on slow graphics rather than dropping frames
      if (raw < 0.5) { frames++; slow += raw }
      if (frames === 40) { if (slow / 40 > 0.0205 && scale > 0.5) { scale = Math.max(0.5, scale * 0.75); resize() } frames = 0; slow = 0 }
      time = (time + dt) % FILM_LENGTH; clock += dt
      pointer.x += (pointer.tx - pointer.x) * 0.09; pointer.y += (pointer.ty - pointer.y) * 0.09
      pointer.ts *= 0.985; pointer.s += (pointer.ts - pointer.s) * 0.08
      draw(); live.current.onTime?.(time)
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.tx = (e.clientX - r.left) / r.width; pointer.ty = 1 - (e.clientY - r.top) / r.height; pointer.ts = 1
    }
    const onLost = (e) => { e.preventDefault(); canvas.style.opacity = 0; program = null }
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    const ro = new ResizeObserver(() => { resize(); if (program) draw() })

    Promise.all(filmPlates().map(loadImage)).then((images) => {
      if (disposed) return
      const textures = images.map((image) => new Texture(gl, { image, generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, wrapS: gl.MIRRORED_REPEAT, wrapT: gl.MIRRORED_REPEAT }))
      const ratio = images.map((i) => i.width / i.height)
      program = new Program(gl, { vertex, fragment, uniforms: {
        uTime: { value: 0 }, uClock: { value: 0 }, uAspect: { value: 1 }, uLift: { value: 0 }, uPointer: { value: [0.5, 0.5, 0] }, uRatios: { value: ratio },
        uFinches: { value: textures[0] }, uTrees: { value: textures[1] }, uMountains: { value: textures[2] }, uBowl: { value: textures[3] },
      } })
      mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
      resize(); draw(); canvas.style.opacity = 1
      if (controls) controls.current = { get time() { return time }, seek: (s) => { time = Math.min(FILM_LENGTH - 0.01, Math.max(0, s)); if (program) draw(); live.current.onTime?.(time) } }
      if (import.meta.env.DEV) window.__film = controls.current // handy for stepping through the film
      live.current.onReady?.(); last = performance.now(); raf = requestAnimationFrame(frame)
    }).catch(() => { /* poster stays */ })

    io.observe(canvas); ro.observe(canvas.parentElement)
    window.addEventListener('pointermove', onMove, { passive: true })
    canvas.addEventListener('webglcontextlost', onLost)
    return () => {
      disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', onMove); canvas.removeEventListener('webglcontextlost', onLost)
      if (controls) controls.current = null
    }
  }, [controls])

  return <canvas ref={canvasRef} className="film-canvas" aria-hidden="true" />
}
