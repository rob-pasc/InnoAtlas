import { useLanguage } from '../../i18n/LanguageContext'

// Rendered only in the example-data build (see App.tsx). The copy lives here
// rather than in translations.ts so the real build contains none of it.
const LIVE_SITE = 'https://innovationslandkarte-bodensee.eu/'

const copy = {
  de: {
    region: 'Hinweis zum Prototyp',
    body:   'Diese Seite ist ein Prototyp – die gezeigten Projektdaten sind Beispieldaten und nicht real. Die offizielle Innovationslandkarte wird unter',
    after:  'erreichbar sein.',
  },
  en: {
    region: 'Prototype notice',
    body:   'This site is a prototype – the project data shown is sample data, not real. The official Innovation Map will be available at',
    after:  '',
  },
} as const

export default function PrototypeBanner() {
  const { lang } = useLanguage()
  const c = copy[lang === 'de' ? 'de' : 'en']

  return (
    <aside aria-label={c.region} className="bg-ink text-paper">
      <p className="max-w-screen-3xl mx-auto px-4 py-2.5 md:px-16 type-copy text-center md:text-left">
        {c.body}{' '}
        <a
          href={LIVE_SITE}
          className="underline underline-offset-2 hover:opacity-75 transition-opacity"
        >
          innovationslandkarte-bodensee.eu
        </a>
        {c.after ? ` ${c.after}` : '.'}
      </p>
    </aside>
  )
}
