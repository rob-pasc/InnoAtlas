import type { Project, Partner } from '../../types/project'
import { TOPIC_COLORS } from '../../config/topicColors'
import placeholderImg from '../../assets/images/default-image-missing-placeholder.jpg'
import ArrowTopRightIcon from '../../assets/icons/arrow-top-right.svg?react'
import CloseIcon from '../../assets/icons/close.svg?react'
import MailIcon from '../../assets/icons/mail.svg?react'
import { useT } from '../../i18n/translations'
import FilterButton from './FilterButton'

function LabeledSection({ label, body }: { label: string; body: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="type-copy-em text-ink">{label}</p>
      <p className="type-copy text-ink">{body}</p>
    </div>
  )
}

function PartnerLink({ partner, isLead, leadLabel }: { partner: Partner; isLead?: boolean; leadLabel: string }) {
  const label = isLead ? `${partner.name} (${leadLabel})` : partner.name
  if (partner.link) {
    return (
      <a
        href={partner.link}
        target="_blank"
        rel="noreferrer"
        className="type-link text-ink inline-flex items-center gap-1"
      >
        <ArrowTopRightIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
        {label}
      </a>
    )
  }
  return <p className="type-copy text-ink">{label}</p>
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

type Props = {
  project: Project
  onClose: () => void
  activeFilters?: { topic: string[]; fokus: string[]; status: string[] }
  onFilterChipClick?: (type: 'topic' | 'fokus' | 'status', value: string) => void
  className?: string
}

export default function ProjectDetailPanel({ project, onClose, activeFilters, onFilterChipClick, className = '' }: Props) {
  const t = useT()
  const firstTopic  = project.filters.topic[0]
  const colorConfig = firstTopic ? TOPIC_COLORS[firstTopic] : undefined
  const stripeClass = colorConfig ? colorConfig.bg : 'bg-ink'

  const hasTextContent  = project.description    || project.objective             || project.results
  const hasDuration     = project.duration.start || project.duration.end          || project.duration.time
  const hasContact      = project.contact.name   || project.contact.organisation  || project.contact.email  || project.contact.phone

  return (
    <div className={`h-full flex flex-col bg-paper overflow-hidden border border-ink ${className}`}>

      {/* Header image */}
      <div className="relative h-40 shrink-0 overflow-hidden">
        <img
          src={project.image.link ?? placeholderImg}
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = placeholderImg }}
          alt={project.title}
          decoding="async"
          className="w-full h-full object-cover"
        />
        <button
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-2 right-2 p-1.5 bg-paper text-ink cursor-pointer hover:bg-ink hover:text-paper transition-colors"
        >
          <CloseIcon className="w-4 h-4" aria-hidden="true" />
        </button>
        {/* Opaque chip, not bg-ink/50: over an arbitrary photo a translucent
            backing gives no contrast guarantee (WCAG 1.4.3). */}
        {project.image.credits && (
          <p className="absolute bottom-1 right-2 type-small text-paper bg-ink px-1">
            {project.image.credits}
          </p>
        )}
      </div>

      {/* Topic accent stripe */}
      <div className={`h-1.5 w-full shrink-0 ${stripeClass}`} aria-hidden="true" />

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">

        {/* Title + subtitle */}
        <div className="flex flex-col gap-1">
          <h3 className="type-h3 text-ink">{project.title}</h3>
          {project.subtitle && (
            <p className="type-copy text-ink">{project.subtitle}</p>
          )}
        </div>

        {/* Tag chips – use FilterButton for identical look and hover effects */}
        <div className="flex flex-wrap gap-2">
          {project.filters.topic.map((v) => (
            <FilterButton key={v} label={t.topicLabels[v] ?? v}
              colorConfig={TOPIC_COLORS[v]}
              active={activeFilters?.topic.includes(v)}
              onToggle={onFilterChipClick ? () => onFilterChipClick('topic', v) : undefined}
            />
          ))}
          {project.filters.fokus.map((v) => (
            <FilterButton key={v} label={t.fokusLabels[v] ?? v}
              active={activeFilters?.fokus.includes(v)}
              onToggle={onFilterChipClick ? () => onFilterChipClick('fokus', v) : undefined}
            />
          ))}
          {project.filters.status.map((v) => (
            <FilterButton key={v} label={t.statusLabels[v] ?? v}
              active={activeFilters?.status.includes(v)}
              onToggle={onFilterChipClick ? () => onFilterChipClick('status', v) : undefined}
            />
          ))}
        </div>

        {/* Website */}
        <a
          href={project.website}
          target="_blank"
          rel="noreferrer"
          className="type-link text-ink inline-flex items-center gap-1"
        >
          <ArrowTopRightIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          {t.projectWebsite}
        </a>

        {/* Description / Objective / Results */}
        {hasTextContent && (
          <div className="flex flex-col gap-4">
            {project.description && (
              <LabeledSection label={t.description} body={project.description} />
            )}
            {project.objective && (
              <LabeledSection label={t.objective} body={project.objective} />
            )}
            {project.results && (
              <LabeledSection label={t.results} body={project.results} />
            )}
          </div>
        )}

        {/* Duration */}
        {hasDuration && (
          <div className="flex flex-col gap-1">
            <p className="type-copy-em text-ink">{t.duration}</p>
            <p className="type-copy text-ink">
              {[project.duration.start, project.duration.end].filter(Boolean).join(' – ')}
              {project.duration.time && (
                <span className="type-small text-ink"> ({project.duration.time})</span>
              )}
            </p>
          </div>
        )}

        {/* Location */}
        <div className="flex flex-col gap-1">
          <p className="type-copy-em text-ink">{t.location}</p>
          <p className="type-copy text-ink">
            {project.location.city}
            {project.filters.country[0] ? `, ${project.filters.country[0]}` : ''}
          </p>
        </div>

        {/* Partners */}
        <div className="flex flex-col gap-1">
          <p className="type-copy-em text-ink">{t.projectPartners}</p>
          <PartnerLink partner={project.partners.lead} isLead leadLabel={t.lead} />
          {project.partners.others.map((p, i) => (
            <PartnerLink key={i} partner={p} leadLabel={t.lead} />
          ))}
        </div>

        {/* Project brief (PDF) */}
        {project.briefLink && (
          <div className="flex flex-col gap-1">
            <p className="type-copy-em text-ink">{t.projectBrief}</p>
            <a
              href={project.briefLink}
              target="_blank"
              rel="noreferrer"
              className="type-link text-ink inline-flex items-center gap-1 self-start"
            >
              <ArrowTopRightIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
              {t.projectBriefLink}
            </a>
          </div>
        )}

        {/* Contact */}
        {hasContact && (
          <div className="flex flex-col">
            <p className="type-copy-em text-ink">{t.contact}</p>
            {project.contact.name         && <p className="type-copy [text-box:normal] text-ink">{project.contact.name}</p>}
            {project.contact.organisation && <p className="type-copy [text-box:normal] text-ink">{project.contact.organisation}</p>}
            {project.contact.email && (
              <a href={`mailto:${project.contact.email}`} className="type-link text-ink inline-flex items-center gap-1 self-start">
                <MailIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {project.contact.email}
              </a>
            )}
            {project.contact.phone && <p className="type-copy [text-box:normal] text-ink">{project.contact.phone}</p>}
          </div>
        )}

      </div>
    </div>
  )
}
