import type {
  ProjectionSummary,
} from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import { buildFederalProjection } from './build-federal-projection'
import { buildStateProjectionSummaries } from './build-state-projection-summaries'
import { sum } from './projection-helpers'

/**
 * Builds the cross-jurisdiction estimate shown throughout the workspace.
 * The calculations stay intentionally simplified for the current product version
 * and feed both the top-line balance and the detailed review breakdowns.
 */
export function buildProjectionSummary({
  taxYearNumber,
  profile,
  residencyPeriods,
  incomeEvents,
  taxPayments,
  taxAdjustments,
}: {
  taxYearNumber: number
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  incomeEvents: IncomeEventRecord[]
  taxPayments: TaxPaymentRecord[]
  taxAdjustments: TaxAdjustmentRecord[]
}): ProjectionSummary {
  const deductionsAndAdjustmentsCents = sum(
    taxAdjustments
      .filter(entry => entry.kind === 'deduction' || entry.kind === 'adjustment')
      .map(entry => entry.amountCents),
  )
  const creditsCents = sum(
    taxAdjustments
      .filter(entry => entry.kind === 'credit' || entry.kind === 'manual-override')
      .map(entry => entry.amountCents),
  )
  const federalProjection = buildFederalProjection({
    taxYearNumber,
    profile,
    incomeEvents,
    taxPayments,
    taxAdjustments,
  })
  const stateSummaries = buildStateProjectionSummaries({
    incomeEvents,
    residencyPeriods,
    taxAdjustments,
    taxPayments,
  })
  const projectedStateLiabilityCents = sum(
    stateSummaries.map(summary => summary.liabilityCents),
  )
  const statePaymentsCents = sum(
    stateSummaries.map(summary => summary.paymentsCents),
  )
  const projectedFederalLiabilityCents = federalProjection.liabilityCents
  const projectedTotalLiabilityCents = projectedFederalLiabilityCents + projectedStateLiabilityCents
  const projectedRefundOrDueCents = (
    federalProjection.refundOrDueCents
  ) + sum(stateSummaries.map(summary => summary.refundOrDueCents))

  const unsupportedCategories = new Set<string>()

  if (profile?.visaCategory === 'f1' || profile?.visaCategory === 'j1') {
    unsupportedCategories.add('Visa-driven exempt-individual and treaty logic is not modeled yet.')
  }

  if (federalProjection.federalTaxYear.usedFallback) {
    unsupportedCategories.add(
      `Tax year ${taxYearNumber} is using ${federalProjection.federalTaxYear.resolvedYear} federal brackets and standard deductions until exact tables are added.`,
    )
  }

  const assumptions = [
    `Federal liability uses the ${federalProjection.federalTaxYear.resolvedYear} IRS ordinary tax brackets and ${federalProjection.filingStatus.replaceAll('-', ' ')} standard deduction.`,
    stateSummaries.length === 0
      ? 'State liability is zero until a state residency row or state payment is added.'
      : 'State liability is split by state using the latest tax setup saved for each state and event-date sourcing defaults.',
    'Credits and manual overrides reduce only the jurisdictions selected on each adjustment row.',
    'Tax-exempt interest is excluded from the estimated taxable base.',
    'Qualified dividends and long-term capital gains still use a simplified preferential federal rate.',
    'Employment entries automatically contribute tracked withholding to the federal and state payment totals.',
  ]

  if (!profile?.filingStatus || !profile?.federalTaxResidence) {
    assumptions.unshift('Missing personal info falls back to single / resident-alien style assumptions.')
  }

  return {
    grossIncomeCents: federalProjection.grossIncomeCents,
    federalPaymentsCents: federalProjection.paymentsCents,
    statePaymentsCents,
    deductionsAndAdjustmentsCents,
    creditsCents,
    projectedFederalLiabilityCents,
    projectedStateLiabilityCents,
    projectedTotalLiabilityCents,
    projectedRefundOrDueCents,
    federalSummary: {
      liabilityCents: federalProjection.liabilityCents,
      paymentsCents: federalProjection.paymentsCents,
      deductionsAndAdjustmentsCents: federalProjection.deductionsAndAdjustmentsCents,
      creditsCents: federalProjection.creditsCents,
      refundOrDueCents: federalProjection.refundOrDueCents,
    },
    federalBreakdown: federalProjection.breakdown,
    stateSummaries,
    unsupportedItems: [...unsupportedCategories],
    assumptions,
  }
}
