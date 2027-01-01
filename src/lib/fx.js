// Interactions shared by the whole site. One set of listeners on the document;
// elements opt in with an attribute, so any new markup gets them for free.
//   .btn            ink fills from where the pointer enters, and the button leans towards it
//   data-sheen      gold light follows the pointer
//   data-tilt       the surface tips like a lacquer tray
//   data-water      a press sends rings across the surface
//   data-moon="url" a round window with that picture follows the pointer
import { gsap, prefersReduced } from './motion.js'

export function startInteractions() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const moon = Object.assign(document.createElement('div'), { className: 'moon-cursor' }), glass = document.createElement('img')
  moon.setAttribute('aria-hidden', 'true'); glass.alt = ''; moon.append(glass); document.body.append(moon)
  const mx = gsap.quickTo(moon, 'x', { duration: 0.55, ease: 'power3' }), my = gsap.quickTo(moon, 'y', { duration: 0.55, ease: 'power3' }), mr = gsap.quickTo(moon, 'rotation', { duration: 0.7, ease: 'power3' })
  let held = null, lastX = 0, moonOn = false

  const place = (el, e) => { const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; el.style.setProperty('--x', `${x}px`); el.style.setProperty('--y', `${y}px`); return { r, px: x / r.width - 0.5, py: y / r.height - 0.5 } }
  const release = () => { if (!held) return; ['--lean-x', '--lean-y', '--tip-x', '--tip-y'].forEach((k) => held.style.removeProperty(k)); held = null }

  const onOver = (e) => {
    if (!fine.matches) return
    const btn = e.target.closest?.('.btn'); if (btn && !btn.contains(e.relatedTarget)) place(btn, e)
    const look = e.target.closest?.('[data-moon]')
    if (look && !prefersReduced()) {
      if (glass.getAttribute('src') !== look.dataset.moon) glass.src = look.dataset.moon
      if (!moonOn) { gsap.set(moon, { x: e.clientX, y: e.clientY }); mx(e.clientX, e.clientX); my(e.clientY, e.clientY) }
    }
    moonOn = Boolean(look) && !prefersReduced(); moon.classList.toggle('on', moonOn)
  }
  const onMove = (e) => {
    if (!fine.matches) return
    const still = prefersReduced()
    if (moonOn) { mx(e.clientX); my(e.clientY); mr(gsap.utils.clamp(-18, 18, (e.clientX - lastX) * 1.6)) } lastX = e.clientX
    const sheen = e.target.closest?.('[data-sheen]'); if (sheen) place(sheen, e)
    const el = e.target.closest?.('.btn, [data-tilt]')
    if (el !== held) release()
    if (!el || still) return
    held = el; const { r, px, py } = place(el, e)
    if (el.matches('.btn')) { el.style.setProperty('--lean-x', `${px * Math.min(18, r.width * 0.09)}px`); el.style.setProperty('--lean-y', `${py * 12}px`) }
    else { el.style.setProperty('--tip-x', `${-py * 9}deg`); el.style.setProperty('--tip-y', `${px * 11}deg`) }
  }
  const onOut = (e) => { const btn = e.target.closest?.('.btn'); if (btn && fine.matches && !btn.contains(e.relatedTarget)) place(btn, e); if (!e.relatedTarget) { release(); moon.classList.remove('on'); moonOn = false } }
  const onDown = (e) => {
    const el = e.target.closest?.('[data-water]'); if (!el || prefersReduced()) return
    const r = el.getBoundingClientRect(), drop = document.createElement('i'); drop.className = 'drop'; drop.style.left = `${e.clientX - r.left}px`; drop.style.top = `${e.clientY - r.top}px`
    drop.innerHTML = '<b></b><b></b><b></b>'; el.append(drop); setTimeout(() => drop.remove(), 1900)
  }
  // a followed link must not leave the window hanging over the next page
  const onClick = () => { moon.classList.remove('on'); moonOn = false }
  const on = [['pointerover', onOver], ['pointermove', onMove], ['pointerout', onOut], ['pointerdown', onDown], ['click', onClick]]
  on.forEach(([n, f]) => document.addEventListener(n, f, { passive: true }))
  return () => { on.forEach(([n, f]) => document.removeEventListener(n, f)); moon.remove() }
}
