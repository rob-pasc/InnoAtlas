import { createContext, useContext } from 'react'

export type Lang = 'de' | 'en'

export type LanguageContextValue = {
  lang:    Lang
  setLang: (lang: Lang) => void
}

/** Provided by LanguageProvider (LanguageContext.tsx). */
export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}
