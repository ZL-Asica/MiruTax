import type { JurisdictionProjectionBreakdown } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { FilingStatus, TaxProfileRecord } from '@/features/profile/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import {
  calculateFederalOrdinaryIncomeTaxCents,
  resolveFederalTaxYearConfiguration,
} from '@/features/projections/lib/federal-tax-config'
import {
  formatRatePercent,
  getLongTermCapitalGainCents,
  getPreferentialFederalRate,
  getQualifiedDividendCents,
  getTaxExemptInterestCents,
  sum,
} from './projection-helpers'

function getFederalBreakdownMethodLabel({
  filingStatus,
  resolvedYear,
  preferentialRate,
}: {
  filingStatus: FilingStatus
  resolvedYear: number
  preferentialRate: number
}) {
  return `${resolvedYear} IRS brackets for ${filingStatus.replaceAll('-', ' ')} with a simplified ${formatRatePercent(preferentialRate)} preferential rate`
}

export interface FederalProjectionResult {
  filingStatus: FilingStatus
  federalTaxYear: ReturnType<typeof resolveFederalTaxYearConfiguration>
  grossIncomeCents: number
  taxExemptInterestCents: number
  deductionsAndAdjustmentsCents: number
  creditsCents: number
  liabilityCents: number
  paymentsCents: number
  refundOrDueCents: number
  breakdown: JurisdictionProjectionBreakdown
}

/**
 * Builds the current-version federal estimate and exposes the intermediate
 * totals the workspace uses for the top-level summary and assumption trail.
 */
export function buildFederalProjection({
  taxYearNumber,
  profile,
  incomeEvents,
  taxPayments,
  taxAdjustments,
}: {
  taxYearNumber: number
  profile: TaxProfileRecord | null | undefined
  incomeEvents: IncomeEventRecord[]
  taxPayments: TaxPaymentRecord[]
  taxAdjustments: TaxAdjustmentRecord[]
}): FederalProjectionResult {
  const filingStatus: FilingStatus = profile?.filingStatus ?? 'single'
  const federalTaxYear = resolveFederalTaxYearConfiguration(taxYearNumber)
  const standardDeductionCents = federalTaxYear.configuration.standardDeductionCents[filingStatus]
  const preferentialRate = getPreferentialFederalRate(profile)

  const grossIncomeCents = sum(incomeEvents.map(event => event.amountCents))
  const taxExemptInterestCents = getTaxExemptInterestCents(incomeEvents)
  const qualifiedDividendCents = getQualifiedDividendCents(incomeEvents)
  const longTermCapitalGainCents = getLongTermCapitalGainCents(incomeEvents)

  const deductionsAndAdjustmentsCents = sum(
    taxAdjustments
      .filter(entry =>
        entry.appliesToFederal
        && (entry.kind === 'deduction' || entry.kind === 'adjustment'),
      )
      .map(entry => entry.amountCents),
  )
  const creditsCents = sum(
    taxAdjustments
      .filter(entry =>
        entry.appliesToFederal
        && (entry.kind === 'credit' || entry.kind === 'manual-override'),
      )
      .map(entry => entry.amountCents),
  )

  const taxableBaseBeforeStandardDeductionCents = Math.max(
    grossIncomeCents
    - taxExemptInterestCents
    - deductionsAndAdjustmentsCents,
    0,
  )
  const taxableIncomeCents = Math.max(
    taxableBaseBeforeStandardDeductionCents - standardDeductionCents,
    0,
  )
  const preferentialIncomeCents = Math.min(
    qualifiedDividendCents + longTermCapitalGainCents,
    taxableIncomeCents,
  )
  const ordinaryIncomeCents = Math.max(
    taxableIncomeCents - preferentialIncomeCents,
    0,
  )

  const grossLiabilityCents = Math.max(
    calculateFederalOrdinaryIncomeTaxCents({
      filingStatus,
      taxableOrdinaryIncomeCents: ordinaryIncomeCents,
      year: federalTaxYear.resolvedYear,
    })
    + Math.round(preferentialIncomeCents * preferentialRate),
    0,
  )

  const paymentsCents = sum(
    taxPayments
      .filter(payment => payment.jurisdiction === 'federal')
      .map(payment => payment.amountCents),
  ) + sum(
    incomeEvents.map(event => event.federalWithholdingCents ?? 0),
  )

  const liabilityCents = Math.max(
    grossLiabilityCents - creditsCents,
    0,
  )

  return {
    filingStatus,
    federalTaxYear,
    grossIncomeCents,
    taxExemptInterestCents,
    deductionsAndAdjustmentsCents,
    creditsCents,
    liabilityCents,
    paymentsCents,
    refundOrDueCents: paymentsCents - liabilityCents,
    breakdown: {
      methodLabel: getFederalBreakdownMethodLabel({
        filingStatus,
        resolvedYear: federalTaxYear.resolvedYear,
        preferentialRate,
      }),
      grossIncomeCents,
      taxExemptIncomeCents: taxExemptInterestCents,
      deductionsAndAdjustmentsCents,
      taxableBaseBeforeStandardDeductionCents,
      standardDeductionCents,
      taxableIncomeCents,
      preferentialIncomeCents,
      ordinaryIncomeCents,
      grossLiabilityCents,
      creditsCents,
      paymentsCents,
      refundOrDueCents: paymentsCents - liabilityCents,
      calculationNotes: [
        `Federal ordinary income uses the ${federalTaxYear.resolvedYear} brackets for ${filingStatus.replaceAll('-', ' ')}.`,
        `Qualified dividends and long-term capital gains use a simplified ${formatRatePercent(preferentialRate)} rate.`,
        federalTaxYear.usedFallback
          ? `The selected tax year falls back to ${federalTaxYear.resolvedYear} federal tables until exact IRS values are added.`
          : 'The selected tax year uses the hard-coded federal table for this workspace version.',
      ],
    },
  }
}
