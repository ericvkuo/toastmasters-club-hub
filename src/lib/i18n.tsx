import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { club, type Locale } from '@/lib/config'

/**
 * Minimal locale state (EN/ZH) for the whole app. Which locales exist and their
 * labels are config-driven (club.config.json -> i18n). No UI strings are stored
 * here — components read club config and use pickLocale().
 */
interface I18nValue {
  locale: Locale
  setLocale: (l: Locale) => void
  locales: Locale[]
  label: (l: Locale) => string
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(club.i18n.defaultLocale)
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      locales: club.i18n.locales,
      label: (l) => club.i18n.localeLabels[l] ?? l,
    }),
    [locale],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useLocale(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useLocale must be used within I18nProvider')
  return ctx
}
