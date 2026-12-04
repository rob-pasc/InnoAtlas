import { useEffect, useState } from 'react'
import { loadProjects } from '../data/parseProjects'
import { useLanguage, type Lang } from '../i18n/language'
import type { Project } from '../types/project'

type UseProjectsResult = {
  projects: Project[]
  loading:  boolean
  error:    Error | null
}

type LoadResult = {
  lang:     Lang
  projects: Project[]
  error:    Error | null
}

/**
 * Load and parse the InnoAtlas Excel dataset for the current language.
 * Re-fetches automatically when the language changes.
 */
export function useProjects(): UseProjectsResult {
  const { lang } = useLanguage()
  const [result, setResult] = useState<LoadResult | null>(null)

  useEffect(() => {
    // Ignore a response that arrives after the language changed again
    let stale = false
    const sheet = lang === 'de' ? 'ger' : 'eng'
    loadProjects(sheet)
      .then((projects) => {
        if (!stale) setResult({ lang, projects, error: null })
      })
      .catch((err: unknown) => {
        if (!stale) setResult({ lang, projects: [], error: err instanceof Error ? err : new Error(String(err)) })
      })
    return () => { stale = true }
  }, [lang])

  // Until the current language's data has arrived: empty and loading
  const current = result?.lang === lang ? result : null
  return {
    projects: current?.projects ?? [],
    loading:  current === null,
    error:    current?.error ?? null,
  }
}
