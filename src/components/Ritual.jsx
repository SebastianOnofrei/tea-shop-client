import { useRef } from 'react'
import Steam from './Steam.jsx'
import { Fade, Lines } from './Reveal.jsx'
import { gsap, prefersReduced, useGSAP } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'

const numerals = ['一', '二', '三', '四', '五']
export default function Ritual() {
  const { t } = useI18n()
  const root = useRef(null), steam = useRef(0.15)
  useGSAP(() => {
    if (prefersReduced()) return
    gsap.fromTo('.ritual-bowl img', { yPercent: 9, scale: 0.86, rotation: -3 }, { yPercent: -3, scale: 1, rotation: 1.5, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } })
    gsap.to(steam, { current: 1, ease: 'none', scrollTrigger: { trigger: '.ritual-steps', start: 'top 60%', end: 'bottom 80%', scrub: true } })
    gsap.utils.toArray('.ritual-steps li').forEach((li) => gsap.fromTo(li, { opacity: 0.18 }, { opacity: 1, duration: 0.6, scrollTrigger: { trigger: li, start: 'top 68%', toggleActions: 'play none none reverse' } }))
  }, { scope: root })
  return (
    <section className="ritual" id="ritual" ref={root} aria-labelledby="ritual-title">
      <div className="ritual-stage">
        <div className="ritual-bowl"><Steam level={steam} /><img src="/media/art/bowl-a.webp" alt={t('ritual.bowlAlt')} loading="lazy" width="1100" height="762" /></div>
        <p className="ritual-credit">{t('ritual.bowl')}</p>
      </div>
      <div className="ritual-copy">
        <Lines id="ritual-title">{t('ritual.title')}</Lines><Fade as="p" className="ritual-lead">{t('ritual.lead')}</Fade>
        <ol className="ritual-steps">{t('ritual.steps').map((s, i) => <li key={s.title}><span lang="zh-Hant" aria-hidden="true">{numerals[i]}</span><div><h3>{s.title}</h3><p>{s.body}</p></div></li>)}</ol>
      </div>
    </section>
  )
}
