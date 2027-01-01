import { Link } from 'react-router'
import Seal from './Seal.jsx'
import { brand } from '../config/brand.js'
import { teas } from '../data/teas.js'
import { useI18n } from '../i18n/index.jsx'

export default function Footer() {
  const { t } = useI18n()
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand"><Seal text={brand.hanzi} lang={brand.hanziLang} clean /><p>{t('footer.line')}</p></div>
        <nav aria-label={t('nav.teas')}><ul>{teas.map((tea) => <li key={tea.id}><Link className="brush-link" to={`/teas/${tea.slug}`} data-moon={tea.photos[0].small}>{t(`teas.${tea.id}.name`)}</Link></li>)}</ul></nav>
        <nav aria-label={t('footer.explore')}><ul>
          <li><Link className="brush-link" to="/#story">{t('nav.story')}</Link></li>
          <li><Link className="brush-link" to="/#values">{t('nav.values')}</Link></li>
          <li><Link className="brush-link" to="/cart">{t('nav.cart')}</Link></li>
          <li><Link className="brush-link" to="/credits">{t('footer.credits')}</Link></li>
        </ul></nav>
      </div>
      <p className="footer-word" aria-hidden="true">{brand.name}</p>
      <p className="footer-note">{t('footer.preview')}</p>
    </footer>
  )
}
