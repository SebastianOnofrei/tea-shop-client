import { shop } from '../config/brand.js'
import { useI18n } from '../i18n/index.jsx'

export default function Quantity({ value, onChange, label }) {
  const { t } = useI18n()
  return (
    <div className="qty" role="group" aria-label={label ?? t('product.quantity')}>
      <button type="button" aria-label={t('product.less')} disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite" key={value}>{value}</output>
      <button type="button" aria-label={t('product.more')} disabled={value >= shop.maxQuantity} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}
