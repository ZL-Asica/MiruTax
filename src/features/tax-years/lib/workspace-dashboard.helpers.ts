import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyStateDefaults } from '@/features/residency/lib/state-context'

export interface WorkspaceBalanceSummary {
  label: string
  tone: 'positive' | 'negative' | 'neutral'
}

const filingStatusLabels = {
  'single': 'Single',
  'married-joint': 'Married filing jointly',
  'married-separate': 'Married filing separately',
  'head-of-household': 'Head of household',
  'qualifying-surviving-spouse': 'Qualifying surviving spouse',
} as const

const federalResidenceLabels = {
  'nra': 'Nonresident alien',
  'ra': 'Resident alien',
  'us-citizen': 'U.S. citizen',
  'pr-resident': 'Puerto Rico resident',
} as const

const visaLabels = {
  none: 'No visa',
  f1: 'F-1 visa',
  j1: 'J-1 visa',
  h1b: 'H-1B visa',
  other: 'Other visa',
} as const

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function getBalanceSummary(
  projectedRefundOrDueCents: number,
): WorkspaceBalanceSummary {
  if (projectedRefundOrDueCents > 0) {
    return {
      label: 'Estimated refund',
      tone: 'positive',
    }
  }

  if (projectedRefundOrDueCents < 0) {
    return {
      label: 'Estimated amount owed',
      tone: 'negative',
    }
  }

  return {
    label: 'Estimated tax balance',
    tone: 'neutral',
  }
}

export function getIdentitySummary(
  profile: TaxProfileRecord | null | undefined,
  stateDefaults: ResidencyStateDefaults,
) {
  const parts = [
    profile?.filingStatus
      ? filingStatusLabels[profile.filingStatus]
      : 'Filing status not set',
    profile?.federalTaxResidence
      ? federalResidenceLabels[profile.federalTaxResidence]
      : 'Federal tax status not set',
  ]

  if (profile?.visaCategory !== undefined && profile.visaCategory !== 'none') {
    parts.push(visaLabels[profile.visaCategory])
  }

  if (stateDefaults.homeState !== undefined && stateDefaults.homeState.length > 0) {
    parts.push(`Home ${stateDefaults.homeState}`)
  }

  if (stateDefaults.workState !== undefined && stateDefaults.workState.length > 0) {
    parts.push(`Work ${stateDefaults.workState}`)
  }

  return parts.join(' • ')
}
