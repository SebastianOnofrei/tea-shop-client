import { useContext, useEffect, useMemo, useState } from 'react'
import { defaultLocale } from '../config/brand.js'
import { I18nContext } from '../lib/contexts.js'
import en from './en.js'
import ro from './ro.js'

const dictionaries = { en, ro }
const numberLocales = { en: 'en-GB', ro: 'ro-RO' }
const lookup = (dict, path) => path.split('.').reduce((node, key) => node?.[key], dict)

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(defaultLocale)
  useEffect(() => { document.documentElement.lang = locale }, [locale])

  const value = useMemo(() => {
    // t('a.b', { n: 2 }) returns the string (or array/object) and fills {n}
    const t = (path, vars) => {
      const found = lookup(dictionaries[locale], path) ?? lookup(en, path) ?? path
      if (typeof found !== 'string' || !vars) return found
      return found.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? '')
    }
    const number = new Intl.NumberFormat(numberLocales[locale] ?? locale, { maximumFractionDigits: 2 })
    return { locale, setLocale, t, money: (amount) => `${number.format(amount)}\u00a0lei` }
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
export const useI18n = () => useContext(I18nContext)
