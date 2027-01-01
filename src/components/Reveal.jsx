import { createContext, useContext, useRef } from 'react'
import { SplitText, gsap, prefersReduced, useGSAP } from '../lib/motion.js'

export const EnteredContext = createContext(true)
export const useEntered = () => useContext(EnteredContext)

/** Headline that rises line by line out of its own baseline. */
export function Lines({ as: Tag = 'h2', children, delay = 0, immediate = false, ...rest }) {
  const ref = useRef(null), entered = useEntered()
  useGSAP(() => {
    if (prefersReduced()) return
    if (!entered) { gsap.set(ref.current, { opacity: 0 }); return }
    gsap.set(ref.current, { opacity: 1 })
    SplitText.create(ref.current, {
      type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'line',
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 112, rotation: 1.5, transformOrigin: '0 100%', duration: 1.15, ease: 'brush', stagger: 0.11, delay,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 86%', once: true },
      }),
    })
  }, { dependencies: [entered, children], revertOnUpdate: true })
  return <Tag ref={ref} {...rest}>{children}</Tag>
}

/** Quiet fade for supporting text and groups (children stagger with `each`). */
export function Fade({ as: Tag = 'div', children, delay = 0, each, immediate = false, ...rest }) {
  const ref = useRef(null), entered = useEntered()
  useGSAP(() => {
    if (prefersReduced()) return
    const targets = each ? ref.current.children : ref.current
    if (!entered) { gsap.set(targets, { opacity: 0 }); return }
    gsap.fromTo(targets, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out', delay, stagger: 0.09, clearProps: 'transform', scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 90%', once: true } })
  }, { dependencies: [entered], revertOnUpdate: true })
  return <Tag ref={ref} {...rest}>{children}</Tag>
}
