import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import Seal from './Seal.jsx'
import { gsap, prefersReduced } from '../lib/motion.js'
import { useCart } from '../lib/cart.jsx'
import { useI18n } from '../i18n/index.jsx'

const Context = createContext(null)
export const useSealStage = () => useContext(Context)

// Adding a tea presses its seal onto the photograph, then sends the seal to the cart.
export function SealStage({ children }) {
  const { add, setOpen } = useCart()
  const { t } = useI18n()
  const layer = useRef(null)
  const [stamps, setStamps] = useState([])
  const [live, setLive] = useState('')
  const next = useRef(0)

  const addTea = useCallback((tea, grams, qty, target) => {
    add(tea.id, grams, qty)
    setLive(''); requestAnimationFrame(() => setLive(t('cart.addedLive', { name: t(`teas.${tea.id}.name`), g: grams })))
    if (prefersReduced() || !target) { setOpen(true); return }
    const r = target.getBoundingClientRect()
    const top = Math.max(90, r.top), bottom = Math.min(window.innerHeight - 40, r.bottom)
    const at = { x: bottom - top > 140 ? r.left + r.width * 0.62 : window.innerWidth / 2, y: bottom - top > 140 ? top + (bottom - top) * 0.58 : window.innerHeight / 2 }
    setStamps((s) => [...s, { id: next.current++, hanzi: tea.hanzi, at, target }])
  }, [add, setOpen, t])

  const animate = useCallback((el, stamp) => {
    if (!el || el.dataset.run) return
    el.dataset.run = '1'
    const cart = document.querySelector('[data-cart-button]')
    const c = cart.getBoundingClientRect()
    const dx = c.left + c.width / 2 - stamp.at.x, dy = c.top + c.height / 2 - stamp.at.y
    const seal = el.querySelector('.seal'), ring = el.querySelector('i')
    gsap.timeline({ onComplete: () => setStamps((s) => s.filter((x) => x.id !== stamp.id)) })
      .fromTo(seal, { scale: 2.7, rotation: 9, autoAlpha: 0 }, { scale: 1, rotation: -4, autoAlpha: 1, duration: 0.34, ease: 'power4.in' })
      .to(stamp.target, { scale: 0.982, duration: 0.07, ease: 'power2.out' }, '>-0.02')
      .to(stamp.target, { scale: 1, duration: 0.7, ease: 'elastic.out(1,0.45)', clearProps: 'scale' })
      .fromTo(ring, { scale: 0.5, opacity: 0.6 }, { scale: 2.1, opacity: 0, duration: 0.7, ease: 'power2.out' }, 0.33)
      .to(seal, { scale: 1.06, duration: 0.12 }, 0.72)
      .to(el, { x: dx, duration: 0.72, ease: 'power2.in' }, 0.8)
      .to(el, { y: dy, duration: 0.72, ease: 'power1.out' }, 0.8)
      .to(seal, { scale: 0.16, rotation: 16, duration: 0.72, ease: 'power2.inOut' }, 0.8)
      .set(seal, { autoAlpha: 0 })
      .fromTo(cart, { scale: 1 }, { keyframes: [{ scale: 1.16, duration: 0.1 }, { scale: 1, duration: 0.55, ease: 'elastic.out(1,0.4)' }] })
      .call(() => setOpen(true), null, '<0.12')
  }, [setOpen])

  const value = useMemo(() => ({ addTea }), [addTea])
  return (
    <Context.Provider value={value}>
      {children}
      <div className="seal-layer" ref={layer} aria-hidden="true">
        {stamps.map((s) => <div key={s.id} className="stamp" style={{ left: s.at.x, top: s.at.y }} ref={(el) => animate(el, s)}><i /><Seal text={s.hanzi} /></div>)}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{live}</p>
    </Context.Provider>
  )
}
