/**
 * Maximum length (characters) of the free-text columns in the dataset.
 *
 * Shared by the app (parseProjects.ts warns in the console) and the Vite
 * config (a build fails while a text is too long), so over-long texts never
 * reach the deployed site. Texts are never truncated: they are partner
 * content, approved as written, so shorten them in the workbook instead.
 */
export const TEXT_LIMITS = {
  ProjectSubtitle:    120,
  ProjectDescription: 700,
  ProjectObjective:   600,
  ProjectResults:     600,
} as const

export type TextLimitViolation = {
  column: keyof typeof TEXT_LIMITS
  length: number
  limit:  number
}

/** The columns of a raw workbook row whose text exceeds its limit. */
export function findTextLimitViolations(row: Record<string, unknown>): TextLimitViolation[] {
  return (Object.keys(TEXT_LIMITS) as (keyof typeof TEXT_LIMITS)[]).flatMap((column) => {
    const value = row[column]
    if (value === undefined || value === null) return []
    const length = String(value).trim().length
    const limit = TEXT_LIMITS[column]
    return length > limit ? [{ column, length, limit }] : []
  })
}
