import { Lines } from '../components/Reveal.jsx'
import { artCredits, fontCredits, photoCredits } from '../data/credits.js'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

const Out = ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>
export default function Credits() {
  const { t } = useI18n()
  useTitle(t('credits.title'))
  const row = (c) => <li key={c.url + c.title}><Out href={c.url}>{c.title}</Out><span>{c.by}{c.source ? `, ${c.source}` : ''}</span><Out href={c.licence.url}>{c.licence.label}</Out></li>
  return (
    <div className="credits page"><Lines as="h1" immediate delay={0.25}>{t('credits.title')}</Lines><p className="credits-lead">{t('credits.lead')}</p>
      <section><h2>{t('credits.art')}</h2><ul>{artCredits.map(row)}</ul></section>
      <section><h2>{t('credits.photos')}</h2><ul>{photoCredits.map(row)}</ul></section>
      <section><h2>{t('credits.film')}</h2><p>{t('credits.filmBody')}</p></section>
      <section><h2>{t('credits.fonts')}</h2><ul>{fontCredits.map((f) => <li key={f.title}><Out href={f.url}>{f.title}</Out><span>{t('credits.ofl')}</span></li>)}</ul></section>
    </div>
  )
}
