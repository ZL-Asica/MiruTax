import { describe, expect, it } from 'vitest'

import { buildWorkspaceDashboard } from './workspace-dashboard'

describe('buildWorkspaceDashboard', () => {
  it('marks a new workspace as not started', () => {
    const result = buildWorkspaceDashboard({
      profileReady: false,
      residencyCount: 0,
      incomeCount: 0,
      paymentCount: 0,
      adjustmentCount: 0,
      timelineWarningCount: 0,
      unsupportedItemCount: 0,
      projectedRefundOrDueCents: 0,
    })

    expect(result.completedSectionCount).toBe(0)
    expect(result.completionPercentage).toBe(0)
    expect(result.balanceSummary).toEqual({
      label: 'Estimated balance',
      tone: 'neutral',
    })
    expect(result.sections.map(section => [section.id, section.status])).toEqual([
      ['overview', 'not-started'],
      ['personal-info', 'not-started'],
      ['residency', 'not-started'],
      ['income', 'not-started'],
      ['payments', 'not-started'],
    ])
    expect(result.nextActionItems).toEqual([
      'Personal information',
      'Residency timeline',
      'Income ledger',
      'Payments and offsets',
    ])
  })

  it('surfaces warnings and partial payment progress', () => {
    const result = buildWorkspaceDashboard({
      profileReady: true,
      residencyCount: 2,
      incomeCount: 4,
      paymentCount: 1,
      adjustmentCount: 0,
      timelineWarningCount: 1,
      unsupportedItemCount: 2,
      projectedRefundOrDueCents: -12500,
    })

    expect(result.completedSectionCount).toBe(2)
    expect(result.balanceSummary).toEqual({
      label: 'Estimated amount due',
      tone: 'negative',
    })
    expect(result.sections.map(section => [section.id, section.status, section.metricLabel])).toEqual([
      ['overview', 'needs-attention', '1 warning'],
      ['personal-info', 'complete', 'Assumptions saved'],
      ['residency', 'needs-attention', '1 timeline issue'],
      ['income', 'complete', '4 entries'],
      ['payments', 'in-progress', '1 entry'],
    ])
    expect(result.nextActionItems).toEqual([
      'Residency timeline',
      'Payments and offsets',
    ])
  })

  it('marks a fully populated return as complete', () => {
    const result = buildWorkspaceDashboard({
      profileReady: true,
      residencyCount: 3,
      incomeCount: 5,
      paymentCount: 2,
      adjustmentCount: 2,
      timelineWarningCount: 0,
      unsupportedItemCount: 0,
      projectedRefundOrDueCents: 27500,
    })

    expect(result.completedSectionCount).toBe(4)
    expect(result.completionPercentage).toBe(100)
    expect(result.balanceSummary).toEqual({
      label: 'Estimated refund',
      tone: 'positive',
    })
    expect(result.sections.map(section => section.status)).toEqual([
      'complete',
      'complete',
      'complete',
      'complete',
      'complete',
    ])
    expect(result.nextActionItems).toEqual([])
  })
})
