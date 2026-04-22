import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyStateDefaults } from '@/features/residency/lib/state-context'

export const workspaceSectionIds = [
  'overview',
  'personal-info',
  'income',
  'adjustments',
  'credits',
  'state',
  'review',
  'filing',
] as const

export type WorkspaceSectionId = (typeof workspaceSectionIds)[number]

export type WorkspaceSectionStatus
  = | 'complete'
    | 'in-progress'
    | 'needs-attention'
    | 'not-started'
    | 'locked'

export interface WorkspaceSidebarSection {
  id: WorkspaceSectionId
  label: string
  shortLabel: string
  description: string
  status: WorkspaceSectionStatus
  countLabel: string
}

interface BuildWorkspaceDashboardOptions {
  filingStatus: 'planning' | 'active' | 'archived' | 'filed'
  profile: TaxProfileRecord | null | undefined
  stateDefaults: ResidencyStateDefaults
  incomeCount: number
  deductionCount: number
  creditCount: number
  federalPaymentCount: number
  statePaymentCount: number
  residencyCount: number
  timelineWarningCount: number
  unsupportedItemCount: number
  projectedRefundOrDueCents: number
}

interface WorkspaceBalanceSummary {
  label: string
  tone: 'positive' | 'negative' | 'neutral'
}

interface WorkspaceSummary {
  balanceSummary: WorkspaceBalanceSummary
  filingStateLabel: string
  identitySummary: string
  progressLabel: string
}

export interface WorkspaceDashboardModel {
  completedSectionCount: number
  totalSectionCount: number
  completionPercentage: number
  summary: WorkspaceSummary
  sections: WorkspaceSidebarSection[]
  nextActionItems: string[]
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

export function getWorkspaceSection(
  value: string | null | undefined,
): WorkspaceSectionId {
  return workspaceSectionIds.find(section => section === value) ?? 'overview'
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

function getBalanceSummary(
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

function getIdentitySummary(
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

export function buildWorkspaceDashboard({
  filingStatus,
  profile,
  stateDefaults,
  incomeCount,
  deductionCount,
  creditCount,
  federalPaymentCount,
  statePaymentCount,
  residencyCount,
  timelineWarningCount,
  unsupportedItemCount,
  projectedRefundOrDueCents,
}: BuildWorkspaceDashboardOptions): WorkspaceDashboardModel {
  const profileReady = Boolean(
    profile?.filingStatus && profile?.federalTaxResidence,
  )
  const paymentCount = federalPaymentCount + statePaymentCount
  const residencyReady = residencyCount > 0
  const reviewReady = profileReady
    && incomeCount > 0
    && timelineWarningCount === 0
  const filingReady = reviewReady && unsupportedItemCount === 0

  const workflowCompletionFlags = [
    profileReady && timelineWarningCount === 0,
    incomeCount > 0,
    deductionCount > 0,
    creditCount > 0,
    paymentCount > 0,
    reviewReady,
  ]

  const completedSectionCount = workflowCompletionFlags.filter(Boolean).length
  const totalSectionCount = workflowCompletionFlags.length

  const sections: WorkspaceSidebarSection[] = [
    {
      id: 'overview',
      label: 'Overview',
      shortLabel: 'Overview',
      description: 'Return totals, filing status, and workflow summary.',
      status:
        timelineWarningCount > 0 || unsupportedItemCount > 0
          ? 'needs-attention'
          : completedSectionCount > 0
            ? 'in-progress'
            : 'not-started',
      countLabel: `${completedSectionCount}/${totalSectionCount} workflow sections`,
    },
    {
      id: 'personal-info',
      label: 'Personal info',
      shortLabel: 'Profile',
      description: 'Filing status, visa, and residency timeline defaults.',
      status:
        timelineWarningCount > 0
          ? 'needs-attention'
          : profileReady && residencyReady
            ? 'complete'
            : profileReady
              ? 'in-progress'
              : 'not-started',
      countLabel:
        timelineWarningCount > 0
          ? pluralize(timelineWarningCount, 'warning')
          : residencyCount > 0
            ? `${pluralize(residencyCount, 'timeline row')} • Profile set`
            : profileReady
              ? 'Profile set'
              : 'Needs setup',
    },
    {
      id: 'income',
      label: 'Income',
      shortLabel: 'Income',
      description: 'Wages, investment income, and other taxable events.',
      status: incomeCount > 0 ? 'complete' : 'not-started',
      countLabel: incomeCount > 0 ? pluralize(incomeCount, 'entry', 'entries') : 'No entries',
    },
    {
      id: 'adjustments',
      label: 'Deductions & adjustments',
      shortLabel: 'Adjustments',
      description: 'Pre-credit deductions, adjustments, and liability offsets.',
      status: deductionCount > 0 ? 'complete' : 'not-started',
      countLabel:
        deductionCount > 0
          ? pluralize(deductionCount, 'item')
          : 'No deductions',
    },
    {
      id: 'credits',
      label: 'Credits',
      shortLabel: 'Credits',
      description: 'Credits and manual overrides that reduce estimated liability.',
      status: creditCount > 0 ? 'complete' : 'not-started',
      countLabel:
        creditCount > 0
          ? pluralize(creditCount, 'item')
          : 'No credits',
    },
    {
      id: 'state',
      label: 'Tax payments',
      shortLabel: 'Payments',
      description: 'Federal and state withholding plus estimated payments.',
      status: paymentCount > 0 ? 'complete' : 'not-started',
      countLabel:
        paymentCount > 0
          ? pluralize(paymentCount, 'payment')
          : 'No payments',
    },
    {
      id: 'review',
      label: 'Review',
      shortLabel: 'Review',
      description: 'Projection warnings, unsupported cases, and estimate audit trail.',
      status:
        !profileReady && incomeCount === 0
          ? 'locked'
          : timelineWarningCount > 0 || unsupportedItemCount > 0
            ? 'needs-attention'
            : reviewReady
              ? 'complete'
              : 'in-progress',
      countLabel:
        timelineWarningCount > 0
          ? pluralize(timelineWarningCount, 'warning')
          : unsupportedItemCount > 0
            ? pluralize(unsupportedItemCount, 'unsupported item')
            : reviewReady
              ? 'Ready to review'
              : 'More inputs needed',
    },
    {
      id: 'filing',
      label: 'Filing & export',
      shortLabel: 'Filing',
      description: 'Current filing readiness and current-version export limitations.',
      status:
        filingStatus === 'filed'
          ? 'complete'
          : filingReady
            ? 'in-progress'
            : 'locked',
      countLabel:
        filingStatus === 'filed'
          ? 'Filed'
          : filingReady
            ? 'Preparation ready'
            : 'Locked until review',
    },
  ]

  const filingStateLabel = filingStatus === 'filed'
    ? 'Filed'
    : !profileReady && incomeCount === 0
        ? 'Setup needed'
        : timelineWarningCount > 0 || unsupportedItemCount > 0
          ? 'Needs review'
          : filingReady
            ? 'Ready for filing'
            : 'In progress'

  const nextActionItems = sections
    .filter(section =>
      section.id !== 'overview'
      && section.id !== 'filing'
      && section.status !== 'complete'
      && section.status !== 'locked',
    )
    .map(section => section.label)

  return {
    completedSectionCount,
    totalSectionCount,
    completionPercentage: Math.round(
      (completedSectionCount / totalSectionCount) * 100,
    ),
    summary: {
      balanceSummary: getBalanceSummary(projectedRefundOrDueCents),
      filingStateLabel,
      identitySummary: getIdentitySummary(profile, stateDefaults),
      progressLabel: `${completedSectionCount} of ${totalSectionCount} workflow sections ready`,
    },
    sections,
    nextActionItems,
  }
}
