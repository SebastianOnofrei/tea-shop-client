import { useEffect, useImperativeHandle, useRef } from 'react'
import { gsap, prefersReduced } from '../lib/motion.js'
import { drawDoors } from '../lib/loaders.js'
import { fitCanvas } from '../lib/teaBowl.js'

// The curtain used with the "gate" loader: two palace gates. They swing inwards to reveal a page, and close between routes.
export default function Gates({ ref }) {
  const root = useRef(null), timeline = useRef(null)
  useEffect(() => {
    const canvases = [...root.current.querySelectorAll('canvas')]
    const draw = () => canvases.forEach((c, i) => { const { ctx, w, h } = fitCanvas(c, 1.5); if (w) drawDoors(ctx, w, h, 1, i ? 'right' : 'left') })
    const ro = new ResizeObserver(draw); ro.observe(root.current); return () => ro.disconnect()
  }, [])
  useImperativeHandle(ref, () => {
    const play = (build) => new Promise((resolve) => {
      timeline.current?.kill()
      const el = root.current, q = gsap.utils.selector(el), tl = gsap.timeline({ onComplete: resolve, onInterrupt: resolve })
      timeline.current = tl; build(tl, q, el)
    })
    return {
      open: ({ slow = false }) => play((tl, q, el) => {
        if (prefersReduced()) { tl.to(el, { autoAlpha: 0, duration: 0.25 }); return }
        const duration = slow ? 1.9 : 0.95, ease = slow ? 'power2.inOut' : 'power3.inOut'
        tl.set(el, { autoAlpha: 1 })
        if (slow) tl.fromTo(q('.gate-light'), { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.in' })
        tl.to(q('.left'), { rotationY: 97, duration, ease }, slow ? 0.4 : 0).to(q('.right'), { rotationY: -97, duration, ease }, '<')
          .to(q('.gate-light'), { opacity: 0, duration: duration * 0.5 }, '<0.3').set(el, { autoAlpha: 0 })
      }),
      close: () => play((tl, q, el) => {
        if (prefersReduced()) { tl.set(q('.half'), { rotationY: 0 }).to(el, { autoAlpha: 1, duration: 0.2 }); return }
        tl.set(el, { autoAlpha: 1 }).to(q('.half'), { rotationY: 0, duration: 0.65, ease: 'power3.inOut' })
      }),
    }
  }, [])
  return (
    <div className="curtain is-gates" ref={root} aria-hidden="true">
      <div className="half left"><canvas /></div><div className="half right"><canvas /></div><i className="gate-light" />
    </div>
  )
}
