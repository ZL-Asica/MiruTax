import { describe, expect, it } from 'vitest'

import {
  buildWorkspaceDashboard,
  getWorkspaceSection,
} from './workspace-dashboard'

describe('workspace dashboard model', () => {
  it('falls back to overview for unknown sections', () => {
    expect(getWorkspaceSection(undefined)).toBe('overview')
    expect(getWorkspaceSection('income')).toBe('income')
    expect(getWorkspaceSection('unknown')).toBe('overview')
  })

  it('builds a setup-needed workspace summary for a new return', () => {
    const result = buildWorkspaceDashboard({
      filingStatus: 'planning',
      profile: null,
      stateDefaults: {},
      incomeCount: 0,
      deductionCount: 0,
      creditCount: 0,
      federalPaymentCount: 0,
      statePaymentCount: 0,
      residencyCount: 0,
      timelineWarningCount: 0,
      unsupportedItemCount: 0,
      projectedRefundOrDueCents: 0,
    })

    expect(result.summary.balanceSummary).toEqual({
      label: 'Estimated tax balance',
      tone: 'neutral',
    })
    expect(result.summary.filingStateLabel).toBe('Setup needed')
    expect(result.summary.identitySummary).toBe(
      'Filing status not set • Federal tax status not set',
    )
    expect(result.sections.map(section => [section.id, section.status, section.countLabel])).toEqual([
      ['overview', 'not-started', '0/6 workflow sections'],
      ['personal-info', 'not-started', 'Needs setup'],
      ['income', 'not-started', 'No entries'],
      ['adjustments', 'not-started', 'No deductions'],
      ['credits', 'not-started', 'No credits'],
      ['state', 'not-started', 'No payments'],
      ['review', 'locked', 'More inputs needed'],
      ['filing', 'locked', 'Locked until review'],
    ])
  })

  it('marks review attention when warnings or unsupported items exist', () => {
    const result = buildWorkspaceDashboard({
      filingStatus: 'active',
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
        visaCategory: 'f1',
      },
      stateDefaults: {
        homeState: 'IL',
        workState: 'IL',
        sourceState: 'IL',
      },
      incomeCount: 4,
      deductionCount: 1,
      creditCount: 0,
      federalPaymentCount: 1,
      statePaymentCount: 0,
      residencyCount: 2,
      timelineWarningCount: 1,
      unsupportedItemCount: 2,
      projectedRefundOrDueCents: -12500,
    })

    expect(result.completedSectionCount).toBe(3)
    expect(result.summary.balanceSummary).toEqual({
      label: 'Estimated amount owed',
      tone: 'negative',
    })
    expect(result.summary.filingStateLabel).toBe('Needs review')
    expect(result.summary.identitySummary).toBe(
      'Single • Resident alien • F-1 visa • Home IL • Work IL',
    )
    expect(result.sections.map(section => [section.id, section.status, section.countLabel])).toEqual([
      ['overview', 'needs-attention', '3/6 workflow sections'],
      ['personal-info', 'needs-attention', '1 warning'],
      ['income', 'complete', '4 entries'],
      ['adjustments', 'complete', '1 item'],
      ['credits', 'not-started', 'No credits'],
      ['state', 'complete', '1 payment'],
      ['review', 'needs-attention', '1 warning'],
      ['filing', 'locked', 'Locked until review'],
    ])
  })

  it('marks a reviewed filed return as complete-ready', () => {
    const result = buildWorkspaceDashboard({
      filingStatus: 'filed',
      profile: {
        filingStatus: 'married-joint',
        federalTaxResidence: 'us-citizen',
        visaCategory: 'none',
      },
      stateDefaults: {
        homeState: 'GA',
        workState: 'GA',
        sourceState: 'GA',
      },
      incomeCount: 5,
      deductionCount: 2,
      creditCount: 2,
      federalPaymentCount: 2,
      statePaymentCount: 1,
      residencyCount: 2,
      timelineWarningCount: 0,
      unsupportedItemCount: 0,
      projectedRefundOrDueCents: 27500,
    })

    expect(result.completionPercentage).toBe(100)
    expect(result.summary.balanceSummary).toEqual({
      label: 'Estimated refund',
      tone: 'positive',
    })
    expect(result.summary.filingStateLabel).toBe('Filed')
    expect(result.sections.find(section => section.id === 'personal-info')?.countLabel).toBe(
      '2 timeline rows • Profile set',
    )
    expect(result.sections.find(section => section.id === 'state')?.countLabel).toBe(
      '3 payments',
    )
    expect(result.sections.find(section => section.id === 'review')?.status).toBe('complete')
    expect(result.sections.find(section => section.id === 'filing')?.status).toBe('complete')
    expect(result.nextActionItems).toEqual([])
  })
})
