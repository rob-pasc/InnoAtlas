import { useLanguage } from './language'

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

export type Translations = {
  /** Accessible names for controls that show no text, plus visually-hidden
   *  landmarks/headings. Never rendered as visible copy. */
  skipToContent:      string
  openMenu:           string
  closeMenu:          string
  close:              string
  projectsHeading:    string
  mainNavLabel:       string
  menuLabel:          string

  // Navbar
  navTitle:    string
  navSubtitle: string

  // HeroSection (intro)
  heroHeading:    string
  heroSubheading: string
  heroBody:       string

  // ContactSection
  contactHeading:    string
  contactFhvOrgName: string
  contactFhvCountry: string
  contactW4Country:  string
  // FilterMapSection
  filtersLabel:      string
  filterByTopic:     string
  filterByFokus:     string
  filterByStatus:    string
  searchProjects:    string
  searchPlaceholder: string
  noProjectsFound:   string
  /** Display label for each canonical (German) topic key */
  topicLabels:    Record<string, string>
  /** Display label for each canonical (German) fokus key */
  fokusLabels: Record<string, string>
  /** Display label for each canonical (German) status key */
  statusLabels:   Record<string, string>

  // Dataset status (SC 4.1.3) — live-region announcements + visible load/error UI
  statusLoading: string
  errorTitle:    string
  errorBody:     string
  /** Announcement for the filtered result count; handles 0 / 1 / n. */
  resultCount:   (count: number) => string

  // ProjectDetailPanel
  back:            string
  projectWebsite:  string
  description:     string
  objective:       string
  results:         string
  duration:        string
  location:        string
  projectPartners: string
  projectBrief:     string   // heading of the PDF brief section
  projectBriefLink: string   // its link text
  contact:         string
  lead:            string   // suffix for the lead partner, e.g. "(Lead)"

  // StatsSection
  statsHeading:       string
  statLabelCountries: (count: number) => string
  statLabelEntries:   (count: number) => string
  statLabelPartners:  (count: number) => string
  statLabelTopics:    (count: number) => string

  // Footer
  footerOrgHref:       string
  footerResearchHref:  string
  footerResearchLabel: string
  footerLegalNavLabel: string
  footerFundingLabel:  string
  /** Logo link targets. Interreg ABH publishes in German only. */
  fundingHrefs:        { interreg: string; swissConfederation: string; wir: string }
  legalLinks:          { label: string; href: string }[]
}

// ---------------------------------------------------------------------------
// German
// ---------------------------------------------------------------------------

const de: Translations = {
  skipToContent:   'Zum Hauptinhalt springen',
  openMenu:        'Menü öffnen',
  closeMenu:       'Menü schließen',
  close:           'Schließen',
  projectsHeading: 'Projekte filtern und auf der Karte erkunden',
  mainNavLabel:    'Hauptnavigation',
  menuLabel:       'Menü',

  // Discretionary hyphens are invisible at ordinary widths and give the two
  // long compound words legal wrap points in a 320px reflow viewport.
  navTitle:    'Innovations\u00ADland\u00ADkarte Bodensee\u00ADregion',
  navSubtitle: 'Innovationslandkarte der Labore des Wissenschaftsverbundes Vierländerregion Bodensee',

  heroHeading:    'Was ist die Innovationslandkarte?',
  heroSubheading: 'Innovationen aus der Vierländerregion entdecken und vernetzen',
  heroBody:       'Die Innovationslandkarte Bodenseeregion macht Innovationsprojekte aus Deutschland, Österreich, der Schweiz und Liechtenstein sichtbar. Sie bündelt Aktivitäten aus Forschung, Wirtschaft, Kommunen und Zivilgesellschaft. Damit schafft sie eine gemeinsame Übersicht über das Innovationsgeschehen in der gesamten Region. Die Plattform entsteht im Rahmen der Labore des Wissenschaftsverbundes Vierländerregion Bodensee (W4) in Zusammenarbeit mit der FHV – Vorarlberg University of Applied Sciences.',

  contactHeading:    'Ansprechpersonen',
  contactFhvOrgName: 'Forschungszentrum Business Informatics',
  contactFhvCountry: 'Österreich',
  contactW4Country:  'Deutschland',
  filtersLabel:      'Filter',
  filterByTopic:     'Nach Thema filtern',
  filterByFokus:     'Nach Fokus filtern',
  filterByStatus:    'Nach Status filtern',
  searchProjects:    'Projekt suchen',
  searchPlaceholder: 'Suchbegriff eingeben',
  noProjectsFound:   'Keine Projekte entsprechen den gewählten Filtern.',

  topicLabels: {
    'Mobilität':           'Mobilität',
    'Energieeffizienz':    'Energieeffizienz',
    'Kreislaufwirtschaft': 'Kreislaufwirtschaft',
    'Technik':             'Technik',
  },
  fokusLabels: {
    'Forschung':                'Forschung',
    'Unternehmen':              'Unternehmen',
    'Gemeinde & Städte':        'Gemeinde & Städte',
    'Bürger:innen-Beteiligung': 'Bürger:innen-Beteiligung',
  },
  statusLabels: {
    'Abgeschlossen': 'Abgeschlossen',
    'Laufend':       'Laufend',
    'Geplant':       'Geplant',
  },

  statusLoading: 'Projektdaten werden geladen …',
  errorTitle:    'Die Projektdaten konnten nicht geladen werden.',
  errorBody:     'Bitte laden Sie die Seite neu. Falls das Problem bestehen bleibt, wenden Sie sich an eine der unten genannten Ansprechpersonen.',
  resultCount: (count) =>
    count === 0 ? 'Keine Projekte gefunden.'
      : count === 1 ? '1 Projekt gefunden.'
        : `${count} Projekte gefunden.`,

  back:            '← Zurück',
  projectWebsite:  'Projektwebsite',
  description:     'Beschreibung',
  objective:       'Zielsetzung',
  results:         'Ergebnisse',
  duration:        'Laufzeit',
  location:        'Standort',
  projectPartners: 'Projektpartner',
  projectBrief:     'Projektsteckbrief',
  projectBriefLink: 'Steckbrief als PDF',
  contact:         'Kontakt',
  lead:            'Lead',

  statsHeading:       'Innovationslandkarte in Zahlen',
  statLabelCountries: (count) => count === 1 ? 'Land' : 'Länder',
  statLabelEntries:   (count) => count === 1 ? 'Eintrag' : 'Einträge',
  statLabelPartners:  (count) => count === 1 ? 'Projektbeteiligte:r' : 'Projektbeteiligte',
  statLabelTopics:    (count) => count === 1 ? 'Thema' : 'Themen',

  footerOrgHref:       'https://www.fhv.at/',
  footerResearchHref:  'https://www.fhv.at/forschung/business-informatics',
  footerResearchLabel: 'Forschungszentrum Business Informatics',
  footerLegalNavLabel: 'Rechtliche Informationen',
  footerFundingLabel:  'Förderung und Partner',
  fundingHrefs: {
    interreg:           'https://www.interreg.org/',
    swissConfederation: 'https://www.seco.admin.ch/de/interreg-de',
    wir:                'https://www.wissenschaftsverbund.org/',
  },
  legalLinks: [
    { label: 'Impressum',        href: 'https://www.fhv.at/impressum' },
    { label: 'Datenschutz',      href: 'https://www.fhv.at/datenschutz' },
    { label: 'Barrierefreiheit', href: 'https://www.fhv.at/divers/footer/barrierefreiheit' },
  ],
}

// ---------------------------------------------------------------------------
// English
// ---------------------------------------------------------------------------

const en: Translations = {
  skipToContent:   'Skip to main content',
  openMenu:        'Open menu',
  closeMenu:       'Close menu',
  close:           'Close',
  projectsHeading: 'Filter projects and explore them on the map',
  mainNavLabel:    'Main navigation',
  menuLabel:       'Menu',

  navTitle:    'Innovation Map Lake Constance Region',
  navSubtitle: 'Innovation Map of the W4 Labs – Wissenschaftsverbund Vierländerregion Bodensee',

  heroHeading:    'What is the Innovation Map?',
  heroSubheading: 'Discover and connect innovations from the four-country Lake Constance region',
  heroBody:       'The Innovation Map Bodenseeregion showcases innovation projects from Germany, Austria, Switzerland, and Liechtenstein. It brings together activities from research, business, municipalities, and civil society. Therefore providing a shared overview of innovation across the entire region. The platform is developed within the framework of the W4 Labs (Wissenschaftsverbund Vierländerregion Bodensee) in collaboration with FHV – Vorarlberg University of Applied Sciences.',

  contactHeading:    'Contact Persons',
  contactFhvOrgName: 'Research Centre for Business Informatics',
  contactFhvCountry: 'Austria',
  contactW4Country:  'Germany',
  filtersLabel:      'Filter',
  filterByTopic:     'Filter by topic',
  filterByFokus:     'Filter by focus',
  filterByStatus:    'Filter by status',
  searchProjects:    'Search projects',
  searchPlaceholder: 'Enter search term',
  noProjectsFound:   'No projects match the selected filters.',

  topicLabels: {
    'Mobilität':           'Mobility',
    'Energieeffizienz':    'Energy Efficiency',
    'Kreislaufwirtschaft': 'Circular Economy',
    'Technik':             'Technology',
  },
  fokusLabels: {
    'Forschung':                'Research',
    'Unternehmen':              'Enterprise',
    'Gemeinde & Städte':        'Communities & Cities',
    'Bürger:innen-Beteiligung': 'Civic Participation',
  },
  statusLabels: {
    'Abgeschlossen': 'Completed',
    'Laufend':       'Ongoing',
    'Geplant':       'Planned',
  },

  statusLoading: 'Loading project data …',
  errorTitle:    'The project data could not be loaded.',
  errorBody:     'Please reload the page. If the problem persists, contact one of the people listed below.',
  resultCount: (count) =>
    count === 0 ? 'No projects found.'
      : count === 1 ? '1 project found.'
        : `${count} projects found.`,

  back:            '← Back',
  projectWebsite:  'Project website',
  description:     'Description',
  objective:       'Objective',
  results:         'Results',
  duration:        'Duration',
  location:        'Location',
  projectPartners: 'Project partners',
  projectBrief:     'Project brief',
  projectBriefLink: 'Brief as PDF (in German)',
  contact:         'Contact',
  lead:            'Lead',

  statsHeading:       'Innovation Map in Numbers',
  statLabelCountries: (count) => count === 1 ? 'Country' : 'Countries',
  statLabelEntries:   (count) => count === 1 ? 'Entry' : 'Entries',
  statLabelPartners:  (count) => count === 1 ? 'Project Participant' : 'Project Participants',
  statLabelTopics:    (count) => count === 1 ? 'Topic' : 'Topics',

  footerOrgHref:       'https://www.fhv.at/en',
  footerResearchHref:  'https://www.fhv.at/en/research/business-informatics',
  footerResearchLabel: 'Research Centre for Business Informatics',
  footerLegalNavLabel: 'Legal information',
  footerFundingLabel:  'Funding and partners',
  fundingHrefs: {
    interreg:           'https://www.interreg.org/',
    swissConfederation: 'https://www.seco.admin.ch/en/interreg-en',
    wir:                'https://www.wissenschaftsverbund.org/englisch',
  },
  legalLinks: [
    { label: 'Imprint',   href: 'https://www.fhv.at/en/misc/footer/imprint' },
    { label: 'Data Protection',  href: 'https://www.fhv.at/en/misc/footer/data-protection' },
    { label: 'Accessibility',   href: 'https://www.fhv.at/en/misc/footer/accessibility' },
  ],
}

// ---------------------------------------------------------------------------
// Translations map + hook
// ---------------------------------------------------------------------------

const translations: Record<string, Translations> = { de, en }

export function useT(): Translations {
  const { lang } = useLanguage()
  return translations[lang]
}
