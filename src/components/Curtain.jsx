import { useImperativeHandle, useRef } from 'react'
import { gsap, prefersReduced } from '../lib/motion.js'

// A closed handscroll: two halves of pine lacquer, each with its roller.
// Opening it reveals the page; every route change rolls it shut and open again.
export default function Curtain({ ref }) {
  const root = useRef(null)
  const timeline = useRef(null)

  useImperativeHandle(ref, () => {
    const play = (build) => new Promise((resolve) => {
      timeline.current?.kill()
      const el = root.current, q = gsap.utils.selector(el)
      const tl = gsap.timeline({ onComplete: resolve, onInterrupt: resolve })
      timeline.current = tl; build(tl, q, el)
    })
    return {
      open: ({ slow = false }) => play((tl, q, el) => {
        if (prefersReduced()) { tl.to(el, { autoAlpha: 0, duration: 0.25 }); return }
        const d = slow ? 1.5 : 0.8
        tl.set(el, { autoAlpha: 1 })
        if (slow) tl.fromTo(q('.rod'), { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: 'power3.inOut' })
        tl.to(q('.left'), { xPercent: -104, duration: d, ease: 'unroll' }, slow ? 0.5 : 0)
          .to(q('.right'), { xPercent: 104, duration: d, ease: 'unroll' }, '<')
          .to(q('.rod'), { scaleX: 0.45, duration: d, ease: 'unroll' }, '<')
          .set(el, { autoAlpha: 0 })
      }),
      close: () => play((tl, q, el) => {
        if (prefersReduced()) { tl.set(q('.half'), { xPercent: 0 }).to(el, { autoAlpha: 1, duration: 0.2 }); return }
        tl.set(el, { autoAlpha: 1 }).set(q('.rod'), { scaleY: 1 })
          .to(q('.half'), { xPercent: 0, duration: 0.55, ease: 'power3.inOut' })
          .to(q('.rod'), { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, '<')
      }),
    }
  }, [])

  return (
    <div className="curtain" ref={root} aria-hidden="true">
      <div className="half left"><i className="rod" /></div>
      <div className="half right"><i className="rod" /></div>
    </div>
  )
}
