import type { ResidencyPeriodRecord } from '../types'

import { formatShortDate } from '@/shared/lib/formatters'

function getGroupKey(period: ResidencyPeriodRecord) {
  if (period.jurisdiction === 'federal') {
    return 'federal'
  }

  return `state:${period.stateCode ?? 'unknown'}`
}

export function getTimelineWarnings(periods: ResidencyPeriodRecord[]) {
  const warnings: string[] = []
  const grouped = new Map<string, ResidencyPeriodRecord[]>()

  for (const period of periods) {
    const key = getGroupKey(period)
    const current = grouped.get(key) ?? []
    current.push(period)
    grouped.set(key, current)
  }

  for (const [key, group] of grouped) {
    const sorted = [...group].sort((left, right) => (
      left.startDate.getTime() - right.startDate.getTime()
    ))

    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1]
      const current = sorted[index]

      if (current.startDate <= previous.endDate) {
        warnings.push(
          `${key === 'federal' ? 'Federal' : key.slice(6)} residency periods overlap around ${formatShortDate(current.startDate)}.`,
        )
      }
      else {
        const gapMs = current.startDate.getTime() - previous.endDate.getTime()
        const gapDays = Math.round(gapMs / (1000 * 60 * 60 * 24)) - 1

        if (gapDays > 0) {
          warnings.push(
            `${key === 'federal' ? 'Federal' : key.slice(6)} residency periods leave a ${gapDays}-day gap between ${formatShortDate(previous.endDate)} and ${formatShortDate(current.startDate)}.`,
          )
        }
      }
    }
  }

  return warnings
}
