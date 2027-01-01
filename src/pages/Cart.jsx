import CartContents from '../components/CartContents.jsx'
import { Lines } from '../components/Reveal.jsx'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

export default function Cart() {
  const { t } = useI18n()
  useTitle(t('cart.title'))
  return <div className="cart-page page"><Lines as="h1" immediate delay={0.25}>{t('cart.title')}</Lines><CartContents page /></div>
}
