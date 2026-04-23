import type { StateProjectionSummary } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import {
  estimateStateTaxLiabilityForProfile,
  getLatestStateTaxProfilesByState,
  getStateCodes,
  resolveStateCodeForEvent,
} from '@/features/residency/lib/state-context'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { getStateLabel } from '@/shared/lib/us-state-options'
import { formatBasisPointsPercent } from './projection-helpers'

function getStateTargetCodes(
  adjustment: TaxAdjustmentRecord,
  residencyPeriods: ResidencyPeriodRecord[],
) {
  switch (adjustment.stateScope) {
    case 'none':
      return []
    case 'specific-state':
      return adjustment.stateCode === undefined ? [] : [adjustment.stateCode]
    case 'all-residency-states':
      return getStateCodes(residencyPeriods)
    case 'residency-state-at-date': {
      const stateCode = resolveStateCodeForEvent({
        periods: residencyPeriods,
        eventDate: adjustment.eventDate,
      })

      return stateCode === undefined ? [] : [stateCode]
    }
  }
}

function getStateBreakdownMethodLabel(
  profile: ReturnType<typeof getLatestStateTaxProfilesByState>[number] | undefined,
) {
  if (profile === undefined) {
    return 'No saved state tax setup yet'
  }

  switch (profile.stateTaxTreatment) {
    case 'no-income-tax':
      return 'No state income tax'
    case 'flat':
      return `Flat ${formatBasisPointsPercent(profile.stateFlatRateBasisPoints ?? 0)} rate`
    case 'custom':
      return `Custom flat ${formatBasisPointsPercent(profile.stateFlatRateBasisPoints ?? 0)} rate`
    case 'capital-gains-only':
      return `Capital gains only at ${formatBasisPointsPercent(profile.stateCapitalGainsRateBasisPoints ?? 0)}`
    case 'graduated':
      return 'Graduated state estimate using the current 4.75% fallback'
  }
}

interface StateAccumulator {
  grossIncomeCents: number
  taxExemptInterestCents: number
  preferentialIncomeCents: number
  paymentsCents: number
  deductionsAndAdjustmentsCents: number
  creditsCents: number
}

function createStateAccumulator(): StateAccumulator {
  return {
    grossIncomeCents: 0,
    taxExemptInterestCents: 0,
    preferentialIncomeCents: 0,
    paymentsCents: 0,
    deductionsAndAdjustmentsCents: 0,
    creditsCents: 0,
  }
}

function getOrCreateStateAccumulator(
  stateAccumulators: Map<string, StateAccumulator>,
  stateCode: string,
) {
  const existing = stateAccumulators.get(stateCode)

  if (existing) {
    return existing
  }

  const created = createStateAccumulator()
  stateAccumulators.set(stateCode, created)
  return created
}

/**
 * Aggregates state-specific income, payment, and adjustment activity into
 * per-state estimates based on the latest residency timeline setup.
 */
export function buildStateProjectionSummaries({
  incomeEvents,
  taxPayments,
  taxAdjustments,
  residencyPeriods,
}: {
  incomeEvents: IncomeEventRecord[]
  taxPayments: TaxPaymentRecord[]
  taxAdjustments: TaxAdjustmentRecord[]
  residencyPeriods: ResidencyPeriodRecord[]
}) {
  const profilesByState = new Map(
    getLatestStateTaxProfilesByState(residencyPeriods).map(profile => [profile.stateCode, profile]),
  )
  const stateAccumulators = new Map<string, StateAccumulator>()

  for (const incomeEvent of incomeEvents) {
    const stateCode = resolveStateCodeForEvent({
      periods: residencyPeriods,
      eventDate: incomeEvent.eventDate,
      sourceStateCode: incomeEvent.sourceState,
    })

    if (stateCode === undefined) {
      continue
    }

    const accumulator = getOrCreateStateAccumulator(stateAccumulators, stateCode)
    accumulator.grossIncomeCents += incomeEvent.amountCents

    if (incomeEvent.category === 'tax-exempt-interest') {
      accumulator.taxExemptInterestCents += incomeEvent.amountCents
    }

    if (incomeEvent.category === 'qualified-dividends') {
      accumulator.preferentialIncomeCents += incomeEvent.amountCents
    }

    if (incomeEvent.category === 'dividends' && incomeEvent.qualifiedDividendAmountCents !== undefined) {
      accumulator.preferentialIncomeCents += incomeEvent.qualifiedDividendAmountCents
    }

    if (incomeEvent.category === 'long-term-capital-gains') {
      accumulator.preferentialIncomeCents += incomeEvent.amountCents
    }

    accumulator.paymentsCents += incomeEvent.stateWithholdingCents ?? 0
  }

  for (const taxPayment of taxPayments) {
    if (taxPayment.jurisdiction !== 'state' || taxPayment.stateCode === undefined) {
      continue
    }

    const accumulator = getOrCreateStateAccumulator(stateAccumulators, taxPayment.stateCode)
    accumulator.paymentsCents += taxPayment.amountCents
  }

  for (const adjustment of taxAdjustments) {
    const stateCodes = [...new Set(getStateTargetCodes(adjustment, residencyPeriods))]

    for (const stateCode of stateCodes) {
      const accumulator = getOrCreateStateAccumulator(stateAccumulators, stateCode)

      if (adjustment.kind === 'deduction' || adjustment.kind === 'adjustment') {
        accumulator.deductionsAndAdjustmentsCents += adjustment.amountCents
      }

      if (adjustment.kind === 'credit' || adjustment.kind === 'manual-override') {
        accumulator.creditsCents += adjustment.amountCents
      }
    }
  }

  const allStateCodes = [...new Set([
    ...profilesByState.keys(),
    ...stateAccumulators.keys(),
  ])].sort((left, right) => left.localeCompare(right))

  return allStateCodes.map((stateCode): StateProjectionSummary => {
    const profile = profilesByState.get(stateCode)
    const accumulator = stateAccumulators.get(stateCode) ?? createStateAccumulator()
    const taxableBaseBeforeStandardDeductionCents = Math.max(
      accumulator.grossIncomeCents
      - accumulator.taxExemptInterestCents
      - accumulator.deductionsAndAdjustmentsCents,
      0,
    )
    const standardDeductionCents = profile?.stateStandardDeductionCents ?? 0
    const taxableIncomeCents = Math.max(
      taxableBaseBeforeStandardDeductionCents - standardDeductionCents,
      0,
    )
    const preferentialIncomeCents = Math.min(
      accumulator.preferentialIncomeCents,
      taxableBaseBeforeStandardDeductionCents,
    )
    const ordinaryIncomeCents = Math.max(
      taxableIncomeCents - Math.min(preferentialIncomeCents, taxableIncomeCents),
      0,
    )
    const grossLiabilityCents = profile === undefined
      ? 0
      : estimateStateTaxLiabilityForProfile({
          profile,
          taxableIncomeCents: taxableBaseBeforeStandardDeductionCents,
          preferentialIncomeCents,
        })
    const liabilityCents = Math.max(grossLiabilityCents - accumulator.creditsCents, 0)
    const calculationNotes = profile === undefined
      ? ['Add a state setup row on the residency timeline before relying on this estimate.']
      : [
          (profile.stateStandardDeductionCents ?? 0) > 0
            ? `State standard deduction of ${formatCurrencyFromCents(profile.stateStandardDeductionCents ?? 0)} is applied before liability is estimated.`
            : 'No state standard deduction is applied in this estimate.',
          profile.stateTaxTreatment === 'capital-gains-only'
            ? 'Only the preferential portion is taxed under the current state setup.'
            : 'General taxable income is used for the current state setup.',
        ]

    return {
      stateCode,
      stateLabel: getStateLabel(stateCode) ?? stateCode,
      liabilityCents,
      paymentsCents: accumulator.paymentsCents,
      deductionsAndAdjustmentsCents: accumulator.deductionsAndAdjustmentsCents,
      creditsCents: accumulator.creditsCents,
      refundOrDueCents: accumulator.paymentsCents - liabilityCents,
      breakdown: {
        methodLabel: getStateBreakdownMethodLabel(profile),
        grossIncomeCents: accumulator.grossIncomeCents,
        taxExemptIncomeCents: accumulator.taxExemptInterestCents,
        deductionsAndAdjustmentsCents: accumulator.deductionsAndAdjustmentsCents,
        taxableBaseBeforeStandardDeductionCents,
        standardDeductionCents,
        taxableIncomeCents,
        preferentialIncomeCents,
        ordinaryIncomeCents,
        grossLiabilityCents,
        creditsCents: accumulator.creditsCents,
        paymentsCents: accumulator.paymentsCents,
        refundOrDueCents: accumulator.paymentsCents - liabilityCents,
        calculationNotes,
      },
    }
  })
}
