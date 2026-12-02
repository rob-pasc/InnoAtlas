import { useT } from '../../i18n/translations'
import ArrowTopRightIcon from '../../assets/icons/arrow-top-right.svg?react'
import interregLogo from '../../assets/logos/interreg.svg'
import swissConfederationLogo from '../../assets/logos/schweizerische-eidgenossenschaft.svg'
import wirLogo from '../../assets/logos/wissenschaftsverbund-vierlaenderregion.svg'

/** Funding and partner marks. Each artwork shares the same 275-unit-wide
 *  canvas, so rendering them at one common width keeps their designed balance.
 *  Loaded as <img> (not inlined) so their internal clip-path ids can't collide
 *  in the DOM and the markup stays out of the JS bundle. The alt text repeats
 *  the wordmarks, which are German proper names whatever the UI language,
 *  hence lang="de" (WCAG 3.1.2); it also serves as each link's name. */
const FUNDING_LOGOS = [
  {
    id: 'interreg',
    src: interregLogo,
    alt: 'Interreg Alpenrhein-Bodensee-Hochrhein – Kofinanziert von der Europäischen Union',
  },
  { id: 'swissConfederation', src: swissConfederationLogo, alt: 'Schweizerische Eidgenossenschaft' },
  { id: 'wir', src: wirLogo, alt: 'Wissenschaftsverbund Vierländerregion Bodensee' },
] as const

export default function Footer() {
  const t = useT()

  return (
    <footer>
      <div className="bg-paper border-t border-ink/10">
        <ul
          aria-label={t.footerFundingLabel}
          className="max-w-screen-3xl mx-auto flex flex-wrap items-center justify-center gap-x-16 gap-y-8 px-4 py-10 md:px-16 tablet:justify-between"
        >
          {FUNDING_LOGOS.map((logo) => (
            <li key={logo.id} className="w-[200px] tablet:w-[240px]">
              <a
                href={t.fundingHrefs[logo.id]}
                target="_blank"
                rel="noreferrer"
                className="block transition-opacity hover:opacity-75"
              >
                <img
                  src={logo.src}
                  alt={logo.alt}
                  lang="de"
                  width={275}
                  className="block w-full h-auto"
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-cat-4">
        <div className="max-w-screen-3xl mx-auto flex flex-col items-center gap-3 px-4 py-8 md:flex-row md:justify-between md:px-16">
          <div className="flex flex-col items-center gap-1 md:items-start">
            <a
              href={t.footerOrgHref}
              target="_blank"
              rel="noreferrer"
              className="type-copy-em text-ink"
            >
              © FHV 2026
            </a>
            <a
              href={t.footerResearchHref}
              target="_blank"
              rel="noreferrer"
              className="type-copy-em text-ink"
            >
              {t.footerResearchLabel}
            </a>
          </div>
          <nav aria-label={t.footerLegalNavLabel} className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {t.legalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="type-link text-ink inline-flex items-center gap-0.5"
              >
                <ArrowTopRightIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
