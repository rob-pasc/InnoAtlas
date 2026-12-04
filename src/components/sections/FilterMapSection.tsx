import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../types/project'
import FilterButton from '../ui/FilterButton'
import SearchInput from '../ui/SearchInput'
import LeafletMap from '../ui/LeafletMap'
import ProjectCard from '../ui/ProjectCard'
import ProjectDetailPanel from '../ui/ProjectDetailPanel'
import ProjectCardSkeleton from '../ui/ProjectCardSkeleton'
import { TOPIC_COLORS } from '../../config/topicColors'
import { useT } from '../../i18n/translations'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useModalOverlay } from '../../hooks/useModalOverlay'

const themeFilters    = ['Mobilität', 'Energieeffizienz', 'Kreislaufwirtschaft', 'Technik']
const fokusFilters    = ['Forschung', 'Unternehmen', 'Gemeinde & Städte', 'Bürger:innen-Beteiligung']
const statusFilters   = ['Abgeschlossen', 'Laufend', 'Geplant']

/** Placeholder cards rendered while the dataset loads. */
const SKELETON_COUNT = 4

/** Delay before the result count is announced. Filtering is re-run on every
 *  search keystroke; announcing each intermediate count would flood the
 *  screen reader with figures the user never asked for. */
const COUNT_ANNOUNCE_MS = 500

function toggle(set: string[], value: string): string[] {
  return set.includes(value) ? set.filter((v) => v !== value) : [...set, value]
}

type FilterMapSectionProps = {
  projects: Project[]
  loading:  boolean
  error:    Error | null
}

export default function FilterMapSection({ projects, loading, error }: FilterMapSectionProps) {
  const t = useT()
  const [activeTopic,       setActiveTopic]       = useState<string[]>([])
  const [activeFokus,       setActiveFokus]       = useState<string[]>([])
  const [activeStatus,      setActiveStatus]      = useState<string[]>([])
  const [searchQuery,       setSearchQuery]       = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null)
  const [filtersOpen,       setFiltersOpen]       = useState(false)
  const [currentCardIndex,  setCurrentCardIndex]  = useState(0)

  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const desktopDetailRef = useRef<HTMLDivElement>(null)
  const desktopTriggerRef = useRef<HTMLElement | null>(null)
  const [canScrollUp,   setCanScrollUp]   = useState(false)
  const [canScrollDown, setCanScrollDown] = useState(false)

  // Deselect whenever the filters change. Adjusted during render (not in an
  // effect) so the stale selection never renders:
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const filterKey = JSON.stringify([activeTopic, activeFokus, activeStatus, searchQuery])
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey)
    setSelectedProjectId(null)
  }

  const activeFilterCount = activeTopic.length + activeFokus.length + activeStatus.length + (searchQuery ? 1 : 0)

  function updateScrollState() {
    const el = scrollRef.current
    if (!el) return
    setCanScrollUp(el.scrollTop > 0)
    setCanScrollDown(el.scrollTop < el.scrollHeight - el.clientHeight - 1)
    if (el.clientWidth > 0) {
      setCurrentCardIndex(Math.round(el.scrollLeft / (el.clientWidth + 16)))
    }
  }

  const filteredProjects = projects
    .filter((p) => {
      const topicOk  = activeTopic.length  === 0 || p.filters.topic.some((t)  => activeTopic.includes(t))
      const fokusOk  = activeFokus.length  === 0 || p.filters.fokus.some((f)  => activeFokus.includes(f))
      const statusOk = activeStatus.length === 0 || p.filters.status.some((s) => activeStatus.includes(s))
      const q = searchQuery.toLowerCase()
      const searchOk = !searchQuery || [
        p.title,
        p.subtitle,
        p.description,
        p.partners.lead.name,
        ...p.partners.others.map((o) => o.name),
      ].some((field) => field?.toLowerCase().includes(q))
      return topicOk && fokusOk && statusOk && searchOk
    })
    .sort((a, b) => {
      const aOrder = a.displayOrder
      const bOrder = b.displayOrder
      if (aOrder !== null && bOrder !== null) return aOrder - bOrder
      if (aOrder !== null) return -1
      if (bOrder !== null) return 1
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })
    })

  useEffect(() => { updateScrollState() }, [filteredProjects])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(() => updateScrollState())
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Reset carousel scroll whenever filters change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0
    }
    updateScrollState()
  }, [filterKey])

  const selectedProject = filteredProjects.find((p) => p.id === selectedProjectId)
  const panelOpen = selectedProject !== undefined

  // Close panel on outside click (desktop sidebar behaviour)
  useEffect(() => {
    if (!panelOpen) return
    // Ignore clicks inside the content block or the mobile sheet; anything
    // else is an outside click that dismisses the panel.
    function handleDocClick(e: MouseEvent) {
      const target = e.target as Node
      if (contentRef.current?.contains(target)) return
      if (sheetRef.current?.contains(target)) return
      setSelectedProjectId(null)
    }
    const id = setTimeout(() => document.addEventListener('click', handleDocClick), 0)
    return () => { clearTimeout(id); document.removeEventListener('click', handleDocClick) }
  }, [panelOpen])

  // Below the tablet breakpoint the detail panel is a bottom sheet: it covers
  // the page, locks body scroll, and therefore has to behave as a modal.
  const isSheet = useMediaQuery('(max-width: 1159px)')
  const filtersCollapsed = isSheet && !filtersOpen

  function openProject(id: number) {
    if (!isSheet && document.activeElement instanceof HTMLElement) {
      desktopTriggerRef.current = document.activeElement
    }
    setSelectedProjectId(id)
  }

  // The desktop list collapses out of view when details open. Move focus into
  // the visible panel, then return it to the trigger once the list is restored.
  // The mobile sheet has equivalent handling in useModalOverlay.
  useEffect(() => {
    if (panelOpen && !isSheet) {
      desktopDetailRef.current?.querySelector<HTMLElement>('button')?.focus()
      return
    }
    if (panelOpen || !desktopTriggerRef.current) return

    const trigger = desktopTriggerRef.current
    desktopTriggerRef.current = null
    requestAnimationFrame(() => {
      if (trigger.isConnected) {
        trigger.focus()
      } else {
        scrollRef.current?.querySelector<HTMLElement>('button')?.focus()
      }
    })
  }, [panelOpen, isSheet])

  useEffect(() => {
    if (!isSheet) return
    document.body.style.overflow = panelOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [panelOpen, isSheet])

  useModalOverlay({
    open: panelOpen,
    active: isSheet,
    containerRef: sheetRef,
    onClose: () => setSelectedProjectId(null),
  })

  // SC 4.1.3 — announce how many projects the current filters yield, once the
  // count settles. Held in state (rather than rendered inline) so the region's
  // text changes only after the debounce, which is what triggers the
  // announcement. Blank while loading or after a failure: those states are
  // announced by the regions in App.tsx and would otherwise be reported here
  // as "no projects found". Clearing runs through the same timer so the effect
  // never calls setState synchronously.
  const [countMessage, setCountMessage] = useState('')
  const resultCount = filteredProjects.length

  useEffect(() => {
    const id = setTimeout(
      () => setCountMessage(loading || error ? '' : t.resultCount(resultCount)),
      COUNT_ANNOUNCE_MS,
    )
    return () => clearTimeout(id)
  }, [resultCount, loading, error, t])

  const filterChipProps = {
    activeFilters: { topic: activeTopic, fokus: activeFokus, status: activeStatus },
    onFilterChipClick: (type: 'topic' | 'fokus' | 'status', value: string) => {
      if (type === 'topic')  setActiveTopic((prev)  => toggle(prev, value))
      if (type === 'fokus')  setActiveFokus((prev)  => toggle(prev, value))
      if (type === 'status') setActiveStatus((prev) => toggle(prev, value))
    },
  }

  return (
    <section className="bg-paper px-4 pt-8 md:px-16 md:pt-12">

      {/* The design has no room for a visible heading here, but the project
          cards below emit <h3> – without this the outline jumps h1 → h3. */}
      <h2 className="sr-only text-ink">{t.projectsHeading}</h2>

      {/* ── Mobile filter toggle ── hidden on desktop */}
      <div className="tablet:hidden mb-4">
        <button
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          aria-controls="project-filters"
          className="flex items-center justify-between w-full type-copy-em text-ink border border-ink px-4 py-3 transition-colors hover:bg-ink hover:text-paper group"
        >
          <span className="flex items-center gap-2.5">
            {t.filtersLabel}
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-ink text-paper type-small group-hover:bg-paper group-hover:text-ink transition-colors">
                {activeFilterCount}
              </span>
            )}
          </span>
          {/* Chevron */}
          <svg
            className={`w-4 h-4 transition-transform duration-300 ease-in-out ${filtersOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 16 16" fill="none" aria-hidden="true"
          >
            <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* ── Filter panel – collapsible on mobile, always open on desktop ── */}
      {/* grid-rows trick: 0fr → 1fr animates height without fixed px values  */}
      <div
        id="project-filters"
        inert={filtersCollapsed || undefined}
        aria-hidden={filtersCollapsed || undefined}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out tablet:grid-rows-[1fr] ${filtersOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">

          {/* Filter row 1: chip filters */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-8 mb-4 md:mb-6 tablet:mt-0 pt-0">
            <div role="group" aria-labelledby="filter-topic-label">
              <p id="filter-topic-label" className="type-copy-em text-ink mb-3">{t.filterByTopic}</p>
              <div className="flex flex-wrap gap-2">
                {themeFilters.map((key) => (
                  <FilterButton
                    key={key}
                    label={t.topicLabels[key] ?? key}
                    colorConfig={TOPIC_COLORS[key]}
                    active={activeTopic.includes(key)}
                    onToggle={() => setActiveTopic((prev) => toggle(prev, key))}
                  />
                ))}
              </div>
            </div>

            <div role="group" aria-labelledby="filter-focus-label">
              <p id="filter-focus-label" className="type-copy-em text-ink mb-3">{t.filterByFokus}</p>
              <div className="flex flex-wrap gap-2">
                {fokusFilters.map((key) => (
                  <FilterButton
                    key={key}
                    label={t.fokusLabels[key] ?? key}
                    active={activeFokus.includes(key)}
                    onToggle={() => setActiveFokus((prev) => toggle(prev, key))}
                  />
                ))}
              </div>
            </div>

            <div role="group" aria-labelledby="filter-status-label">
              <p id="filter-status-label" className="type-copy-em text-ink mb-3">{t.filterByStatus}</p>
              <div className="flex flex-wrap gap-2">
                {statusFilters.map((key) => (
                  <FilterButton
                    key={key}
                    label={t.statusLabels[key] ?? key}
                    active={activeStatus.includes(key)}
                    onToggle={() => setActiveStatus((prev) => toggle(prev, key))}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Filter row 2: search */}
          <div className="mb-4 md:mb-8">
            <label htmlFor="project-search" className="block type-copy-em text-ink mb-3">{t.searchProjects}</label>
            <SearchInput id="project-search" value={searchQuery} onChange={setSearchQuery} placeholder={t.searchPlaceholder} />
          </div>

        </div>
      </div>

      {/* ── Project list + Map + Desktop detail panel ── */}
      <div ref={contentRef} className="flex flex-col tablet:flex-row tablet:h-135 2xl:h-150">

        {/* Scrollable project list */}
        <div
          inert={(panelOpen && !isSheet) || undefined}
          aria-hidden={(panelOpen && !isSheet) || undefined}
          className={`order-2 tablet:order-1 mt-4 tablet:mt-0 tablet:shrink-0 tablet:overflow-hidden tablet:transition-all tablet:duration-300 tablet:ease-in-out ${panelOpen ? 'w-full tablet:w-0' : 'w-full tablet:w-110'}`}
        >
          <div className="flex flex-col tablet:block tablet:h-full">

            {/* Scroll container – horizontal snap on mobile, vertical on desktop */}
            <div
              ref={scrollRef}
              onScroll={updateScrollState}
              className="flex flex-row overflow-x-auto snap-x snap-mandatory gap-4 max-tablet:[scrollbar-width:none] max-tablet:[&::-webkit-scrollbar]:hidden tablet:flex-col tablet:overflow-x-hidden tablet:overflow-y-auto tablet:h-full tablet:w-110 tablet:pr-4 tablet:[scrollbar-gutter:stable]"
              style={{ maskImage: `linear-gradient(to bottom, ${canScrollUp ? 'transparent' : 'black'} 0%, black ${canScrollUp ? '24px' : '0px'}, black calc(100% - ${canScrollDown ? '24px' : '0px'}), ${canScrollDown ? 'transparent' : 'black'} 100%)` }}
            >
              {loading ? (
                Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <div key={`skeleton-${i}`} className="snap-center shrink-0 w-full">
                    <ProjectCardSkeleton index={i} />
                  </div>
                ))
              ) : error ? (
                <div className="snap-center shrink-0 w-full border border-ink px-4 py-4 flex flex-col gap-2">
                  <p className="type-copy-em text-ink">{t.errorTitle}</p>
                  <p className="type-copy text-ink/70">{t.errorBody}</p>
                </div>
              ) : filteredProjects.length === 0 ? (
                <p className="type-copy text-ink/70 pt-2">{t.noProjectsFound}</p>
              ) : filteredProjects.map((project) => (
                <div key={project.id} className="snap-center shrink-0 w-full">
                  <ProjectCard
                    project={project}
                    onClick={openProject}
                    selected={project.id === selectedProjectId}
                  />
                </div>
              ))}
            </div>

            <p role="status" className="sr-only text-ink">{countMessage}</p>

            {/* Dot / count indicator – mobile only */}
            {filteredProjects.length > 1 && (
              <div className="flex justify-center items-center gap-1.5 mt-3 tablet:hidden">
                {filteredProjects.length <= 8 ? (
                  filteredProjects.map((project, i) => (
                    <button
                      key={i}
                      onClick={() => scrollRef.current?.scrollTo({ left: i * (scrollRef.current.clientWidth + 16), behavior: 'smooth' })}
                      aria-label={project.title}
                      aria-pressed={i === currentCardIndex}
                      className={`h-1.5 rounded-full transition-all duration-300 ${i === currentCardIndex ? 'w-6 bg-ink' : 'w-1.5 bg-ink/50 hover:bg-ink/70'}`}
                    />
                  ))
                ) : (
                  <p className="type-small text-ink/70">{currentCardIndex + 1} / {filteredProjects.length}</p>
                )}
              </div>
            )}

          </div>
          <div className="h-4 tablet:hidden" />
        </div>

        {/* Map */}
        <div
          className="order-1 tablet:order-2 isolate map-height shrink-0 tablet:shrink tablet:flex-1 border border-ink"
        >
          <LeafletMap
            projects={filteredProjects}
            onSelectProject={openProject}
            selectedId={selectedProjectId}
          />
        </div>

        {/* Desktop detail panel – tablet+ only */}
        <div
          className={`hidden tablet:block tablet:order-3 tablet:shrink-0 tablet:overflow-hidden tablet:transition-all tablet:duration-300 tablet:ease-in-out ${panelOpen ? 'tablet:w-110' : 'tablet:w-0'}`}
        >
          {selectedProject && (
            <div ref={desktopDetailRef} className="tablet:w-110 tablet:h-full tablet:pl-4">
              <ProjectDetailPanel
                project={selectedProject}
                onClose={() => setSelectedProjectId(null)}
                {...filterChipProps}
              />
            </div>
          )}
        </div>

      </div>

      {/* ── Mobile bottom sheet ── tablet+ never renders these */}

      {/* Backdrop */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 tablet:hidden bg-ink/40 transition-opacity duration-300 ${panelOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setSelectedProjectId(null)}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        role={isSheet && panelOpen ? 'dialog' : undefined}
        aria-modal={(isSheet && panelOpen) || undefined}
        aria-label={selectedProject?.title}
        className={`fixed inset-x-0 bottom-0 z-50 tablet:hidden transition-transform duration-300 ease-in-out ${panelOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {/* Drag handle bar */}
        <div className="flex justify-center pt-3 pb-2.5 bg-paper border-t border-ink">
          <div className="w-10 h-1 bg-ink/20" />
        </div>
        {/* Panel */}
        <div className="h-dvh">
          {selectedProject && (
            <ProjectDetailPanel
              project={selectedProject}
              onClose={() => setSelectedProjectId(null)}
              className="border-t-0 border-x-0"
              {...filterChipProps}
            />
          )}
        </div>
      </div>

    </section>
  )
}
