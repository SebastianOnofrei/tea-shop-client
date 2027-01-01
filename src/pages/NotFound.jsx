import { Link } from 'react-router'
import { Lines } from '../components/Reveal.jsx'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

export default function NotFound() {
  const { t } = useI18n()
  useTitle(t('notFound.title'))
  return (
    <div className="lost page"><div><Lines as="h1" immediate delay={0.25}>{t('notFound.title')}</Lines><p>{t('notFound.body')}</p>
      <div className="hero-actions"><Link to="/teas" className="btn btn-seal"><span>{t('notFound.teas')}</span></Link><Link to="/" className="brush-link">{t('notFound.cta')}</Link></div></div></div>
  )
}
