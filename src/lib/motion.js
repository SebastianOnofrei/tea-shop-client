import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { useSyncExternalStore } from 'react'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP)
// Two house curves: a brush that lands and drags, and a stamp that hits.
CustomEase.create('brush', 'M0,0 C0.18,0.72 0.16,1 1,1')
CustomEase.create('unroll', 'M0,0 C0.7,0 0.15,1 1,1')
ScrollTrigger.config({ ignoreMobileResize: true })

if (import.meta.env.DEV) window.__gsap = gsap

const query = window.matchMedia('(prefers-reduced-motion: reduce)')
export const prefersReduced = () => query.matches
export const useReducedMotion = () => useSyncExternalStore((cb) => {
  query.addEventListener('change', cb)
  return () => query.removeEventListener('change', cb)
}, prefersReduced)

let lenis = null
export function startSmoothScroll() {
  lenis = new Lenis({ lerp: 0.11, anchors: false })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null }
}
export const lockScroll = (locked) => {
  document.documentElement.classList.toggle('is-locked', locked)
  if (locked) lenis?.stop(); else lenis?.start()
}
export function scrollTo(target, { immediate = false } = {}) {
  if (lenis) { lenis.resize(); lenis.scrollTo(target, { immediate, force: true, duration: 1.4 }) }
  else if (typeof target === 'number') window.scrollTo(0, target)
  else target.scrollIntoView()
}
export { gsap, ScrollTrigger, SplitText, useGSAP }
