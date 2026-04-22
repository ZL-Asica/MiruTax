import type { ProjectionSummary } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function getFederalRate(profile: TaxProfileRecord | null | undefined) {
  const filingStatus = profile?.filingStatus ?? 'single'
  const federalTaxResidence = profile?.federalTaxResidence ?? 'ra'

  const filingStatusBaseRates: Record<string, number> = {
    'single': 0.17,
    'married-joint': 0.12,
    'married-separate': 0.16,
    'head-of-household': 0.14,
    'qualifying-surviving-spouse': 0.12,
  }

  const residenceAdjustments: Record<string, number> = {
    'nra': 0.03,
    'ra': 0,
    'us-citizen': 0.01,
    'pr-resident': -0.03,
  }

  return (
    (filingStatusBaseRates[filingStatus] ?? filingStatusBaseRates.single)
    + (residenceAdjustments[federalTaxResidence] ?? 0)
  )
}

function getStateRate(
  residencyPeriods: ResidencyPeriodRecord[],
  profile: TaxProfileRecord | null | undefined,
) {
  const hasStatePresence = residencyPeriods.some(period => period.jurisdiction === 'state')
    || Boolean(profile?.homeState)
    || Boolean(profile?.workState)

  return hasStatePresence ? 0.0475 : 0
}

export function buildProjectionSummary({
  profile,
  residencyPeriods,
  incomeEvents,
  taxPayments,
  taxAdjustments,
}: {
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  incomeEvents: IncomeEventRecord[]
  taxPayments: TaxPaymentRecord[]
  taxAdjustments: TaxAdjustmentRecord[]
}): ProjectionSummary {
  const grossIncomeCents = sum(incomeEvents.map(event => event.amountCents))
  const taxExemptInterestCents = sum(
    incomeEvents
      .filter(event => event.category === 'tax-exempt-interest')
      .map(event => event.amountCents),
  )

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

  const taxableIncomeCents = Math.max(
    grossIncomeCents - taxExemptInterestCents - deductionsAndAdjustmentsCents,
    0,
  )

  const projectedFederalLiabilityCents = Math.max(
    Math.round(taxableIncomeCents * getFederalRate(profile)),
    0,
  )
  const projectedStateLiabilityCents = Math.max(
    Math.round(taxableIncomeCents * getStateRate(residencyPeriods, profile)),
    0,
  )
  const projectedTotalLiabilityCents = Math.max(
    projectedFederalLiabilityCents + projectedStateLiabilityCents - creditsCents,
    0,
  )

  const federalPaymentsCents = sum(
    taxPayments
      .filter(payment => payment.jurisdiction === 'federal')
      .map(payment => payment.amountCents),
  )
  const statePaymentsCents = sum(
    taxPayments
      .filter(payment => payment.jurisdiction === 'state')
      .map(payment => payment.amountCents),
  )
  const projectedRefundOrDueCents = federalPaymentsCents
    + statePaymentsCents
    - projectedTotalLiabilityCents

  const unsupportedCategories = new Set<string>()

  if (incomeEvents.some(event => event.category === 'qualified-dividends')) {
    unsupportedCategories.add('Qualified dividends are still treated as ordinary income in this estimate.')
  }

  if (incomeEvents.some(event => event.category === 'long-term-capital-gains')) {
    unsupportedCategories.add('Long-term capital gains are still treated as ordinary income in this estimate.')
  }

  if (profile?.visaCategory === 'f1' || profile?.visaCategory === 'j1') {
    unsupportedCategories.add('Visa-driven exempt-individual and treaty logic is not modeled yet.')
  }

  const assumptions = [
    `Federal liability uses a rough effective rate for ${profile?.filingStatus ?? 'single'} / ${profile?.federalTaxResidence ?? 'ra'} assumptions.`,
    'State liability uses a generic 4.75% placeholder when state presence exists.',
    'Credits and manual overrides change liability dollar-for-dollar.',
    'Tax-exempt interest is excluded from the estimated taxable base.',
  ]

  if (!profile?.filingStatus || !profile?.federalTaxResidence) {
    assumptions.unshift('Missing personal info falls back to single / resident-alien style assumptions.')
  }

  return {
    grossIncomeCents,
    federalPaymentsCents,
    statePaymentsCents,
    deductionsAndAdjustmentsCents,
    creditsCents,
    projectedFederalLiabilityCents,
    projectedStateLiabilityCents,
    projectedTotalLiabilityCents,
    projectedRefundOrDueCents,
    unsupportedItems: [...unsupportedCategories],
    assumptions,
  }
}
