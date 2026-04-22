export type WorkspaceDashboardStatus =
  | 'complete'
  | 'in-progress'
  | 'needs-attention'
  | 'not-started'

export type WorkspaceDashboardTabId =
  | 'overview'
  | 'personal-info'
  | 'residency'
  | 'income'
  | 'payments'

export interface WorkspaceDashboardSection {
  id: WorkspaceDashboardTabId
  label: string
  description: string
  status: WorkspaceDashboardStatus
  metricLabel: string
}

interface BuildWorkspaceDashboardOptions {
  profileReady: boolean
  residencyCount: number
  incomeCount: number
  paymentCount: number
  adjustmentCount: number
  timelineWarningCount: number
  unsupportedItemCount: number
  projectedRefundOrDueCents: number
}

interface WorkspaceBalanceSummary {
  label: string
  tone: 'positive' | 'negative' | 'neutral'
}

export interface WorkspaceDashboardModel {
  completedSectionCount: number
  totalSectionCount: number
  completionPercentage: number
  sections: WorkspaceDashboardSection[]
  nextActionItems: string[]
  balanceSummary: WorkspaceBalanceSummary
}

function pluralize(count: number, noun: string) {
  if (count === 1) {
    return `${count} ${noun}`
  }

  if (noun.endsWith('y')) {
    return `${count} ${noun.slice(0, -1)}ies`
  }

  return `${count} ${noun}s`
}

function getBalanceSummary(projectedRefundOrDueCents: number): WorkspaceBalanceSummary {
  if (projectedRefundOrDueCents > 0) {
    return {
      label: 'Estimated refund',
      tone: 'positive',
    }
  }

  if (projectedRefundOrDueCents < 0) {
    return {
      label: 'Estimated amount due',
      tone: 'negative',
    }
  }

  return {
    label: 'Estimated balance',
    tone: 'neutral',
  }
}

export function buildWorkspaceDashboard({
  profileReady,
  residencyCount,
  incomeCount,
  paymentCount,
  adjustmentCount,
  timelineWarningCount,
  unsupportedItemCount,
  projectedRefundOrDueCents,
}: BuildWorkspaceDashboardOptions): WorkspaceDashboardModel {
  const paymentEntryCount = paymentCount + adjustmentCount
  const paymentsAreComplete = paymentCount > 0 && adjustmentCount > 0
  const completedSectionCount = [
    profileReady,
    residencyCount > 0 && timelineWarningCount === 0,
    incomeCount > 0,
    paymentsAreComplete,
  ].filter(Boolean).length
  const totalSectionCount = 4

  const sections: WorkspaceDashboardSection[] = [
    {
      id: 'overview',
      label: 'Return summary',
      description: 'Review refund or due, unsupported items, and what to tackle next.',
      status:
        timelineWarningCount > 0 || unsupportedItemCount > 0
          ? 'needs-attention'
          : completedSectionCount === totalSectionCount
            ? 'complete'
            : completedSectionCount > 0
              ? 'in-progress'
              : 'not-started',
      metricLabel:
        timelineWarningCount > 0
          ? pluralize(timelineWarningCount, 'warning')
          : unsupportedItemCount > 0
            ? pluralize(unsupportedItemCount, 'unsupported item')
            : `${completedSectionCount}/${totalSectionCount} sections ready`,
    },
    {
      id: 'personal-info',
      label: 'Personal information',
      description: 'Set filing status, federal tax residency, and default states for this year.',
      status: profileReady ? 'complete' : 'not-started',
      metricLabel: profileReady ? 'Assumptions saved' : 'Needs assumptions',
    },
    {
      id: 'residency',
      label: 'Residency timeline',
      description: 'Capture federal and state residency periods for the filing year.',
      status:
        timelineWarningCount > 0
          ? 'needs-attention'
          : residencyCount > 0
            ? 'complete'
            : 'not-started',
      metricLabel:
        timelineWarningCount > 0
          ? pluralize(timelineWarningCount, 'timeline issue')
          : residencyCount > 0
            ? pluralize(residencyCount, 'period')
            : 'No periods yet',
    },
    {
      id: 'income',
      label: 'Income ledger',
      description: 'Add wages, interest, gains, and other income as dated events.',
      status: incomeCount > 0 ? 'complete' : 'not-started',
      metricLabel:
        incomeCount > 0
          ? pluralize(incomeCount, 'entry')
          : 'No income yet',
    },
    {
      id: 'payments',
      label: 'Payments and offsets',
      description: 'Track withholding, estimated payments, credits, and adjustments.',
      status:
        paymentEntryCount === 0
          ? 'not-started'
          : !paymentsAreComplete
            ? 'in-progress'
            : 'complete',
      metricLabel:
        paymentEntryCount > 0
          ? pluralize(paymentEntryCount, 'entry')
          : 'No payments yet',
    },
  ]

  const nextActionItems = sections
    .filter(section => section.id !== 'overview' && section.status !== 'complete')
    .map(section => section.label)

  return {
    completedSectionCount,
    totalSectionCount,
    completionPercentage: Math.round((completedSectionCount / totalSectionCount) * 100),
    sections,
    nextActionItems,
    balanceSummary: getBalanceSummary(projectedRefundOrDueCents),
  }
}
