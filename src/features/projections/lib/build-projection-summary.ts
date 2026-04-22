import type {
  JurisdictionProjectionBreakdown,
  ProjectionSummary,
  StateProjectionSummary,
} from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { FilingStatus, TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import {
  calculateFederalOrdinaryIncomeTaxCents,
  resolveFederalTaxYearConfiguration,
} from '@/features/projections/lib/federal-tax-config'
import {
  estimateStateTaxLiabilityForProfile,
  getLatestStateTaxProfilesByState,
  getStateCodes,
  resolveStateCodeForEvent,
} from '@/features/residency/lib/state-context'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { getStateLabel } from '@/shared/lib/us-state-options'

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function formatBasisPointsPercent(basisPoints: number) {
  return `${(basisPoints / 100).toFixed(2)}%`
}

function formatRatePercent(rate: number) {
  return `${(rate * 100).toFixed(0)}%`
}

function getPreferentialFederalRate(
  profile: TaxProfileRecord | null | undefined,
) {
  switch (profile?.federalTaxResidence) {
    case 'nra':
      return 0.15
    case undefined:
    case 'ra':
    case 'us-citizen':
      return 0.15
    case 'pr-resident':
      return 0.1
  }
}

function getQualifiedDividendCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents.map((event) => {
      if (event.category === 'qualified-dividends') {
        return event.amountCents
      }

      return event.qualifiedDividendAmountCents ?? 0
    }),
  )
}

function getLongTermCapitalGainCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents
      .filter(event => event.category === 'long-term-capital-gains')
      .map(event => event.amountCents),
  )
}

function getTaxExemptInterestCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents
      .filter(event => event.category === 'tax-exempt-interest')
      .map(event => event.amountCents),
  )
}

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

function getStateProjectionSummaries({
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
      .filter(entry => entry.kind === 'deduction' || entry.kind === 'adjustment')
      .map(entry => entry.amountCents),
  )
  const creditsCents = sum(
    taxAdjustments
      .filter(entry => entry.kind === 'credit' || entry.kind === 'manual-override')
      .map(entry => entry.amountCents),
  )

  const federalDeductionsAndAdjustmentsCents = sum(
    taxAdjustments
      .filter(entry =>
        entry.appliesToFederal
        && (entry.kind === 'deduction' || entry.kind === 'adjustment'),
      )
      .map(entry => entry.amountCents),
  )
  const federalCreditsCents = sum(
    taxAdjustments
      .filter(entry =>
        entry.appliesToFederal
        && (entry.kind === 'credit' || entry.kind === 'manual-override'),
      )
      .map(entry => entry.amountCents),
  )

  const federalTaxableIncomeCents = Math.max(
    grossIncomeCents
    - taxExemptInterestCents
    - federalDeductionsAndAdjustmentsCents
    - standardDeductionCents,
    0,
  )
  const federalTaxableBaseBeforeStandardDeductionCents = Math.max(
    grossIncomeCents
    - taxExemptInterestCents
    - federalDeductionsAndAdjustmentsCents,
    0,
  )
  const preferentialIncomeCents = Math.min(
    qualifiedDividendCents + longTermCapitalGainCents,
    federalTaxableIncomeCents,
  )
  const ordinaryIncomeCents = Math.max(
    federalTaxableIncomeCents - preferentialIncomeCents,
    0,
  )

  const federalGrossLiabilityCents = Math.max(
    calculateFederalOrdinaryIncomeTaxCents({
      filingStatus,
      taxableOrdinaryIncomeCents: ordinaryIncomeCents,
      year: federalTaxYear.resolvedYear,
    })
    + Math.round(preferentialIncomeCents * preferentialRate),
    0,
  )

  const federalPaymentsCents = sum(
    taxPayments
      .filter(payment => payment.jurisdiction === 'federal')
      .map(payment => payment.amountCents),
  ) + sum(
    incomeEvents.map(event => event.federalWithholdingCents ?? 0),
  )

  const federalLiabilityCents = Math.max(
    federalGrossLiabilityCents - federalCreditsCents,
    0,
  )
  const federalBreakdown: JurisdictionProjectionBreakdown = {
    methodLabel: getFederalBreakdownMethodLabel({
      filingStatus,
      resolvedYear: federalTaxYear.resolvedYear,
      preferentialRate,
    }),
    grossIncomeCents,
    taxExemptIncomeCents: taxExemptInterestCents,
    deductionsAndAdjustmentsCents: federalDeductionsAndAdjustmentsCents,
    taxableBaseBeforeStandardDeductionCents: federalTaxableBaseBeforeStandardDeductionCents,
    standardDeductionCents,
    taxableIncomeCents: federalTaxableIncomeCents,
    preferentialIncomeCents,
    ordinaryIncomeCents,
    grossLiabilityCents: federalGrossLiabilityCents,
    creditsCents: federalCreditsCents,
    paymentsCents: federalPaymentsCents,
    refundOrDueCents: federalPaymentsCents - federalLiabilityCents,
    calculationNotes: [
      `Federal ordinary income uses the ${federalTaxYear.resolvedYear} brackets for ${filingStatus.replaceAll('-', ' ')}.`,
      `Qualified dividends and long-term capital gains use a simplified ${formatRatePercent(preferentialRate)} rate.`,
      federalTaxYear.usedFallback
        ? `The selected tax year falls back to ${federalTaxYear.resolvedYear} federal tables until exact IRS values are added.`
        : 'The selected tax year uses the hard-coded federal table for this workspace version.',
    ],
  }

  const stateSummaries = getStateProjectionSummaries({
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
  const projectedFederalLiabilityCents = federalLiabilityCents
  const projectedTotalLiabilityCents = projectedFederalLiabilityCents + projectedStateLiabilityCents
  const projectedRefundOrDueCents = (
    federalPaymentsCents - federalLiabilityCents
  ) + sum(stateSummaries.map(summary => summary.refundOrDueCents))

  const unsupportedCategories = new Set<string>()

  if (profile?.visaCategory === 'f1' || profile?.visaCategory === 'j1') {
    unsupportedCategories.add('Visa-driven exempt-individual and treaty logic is not modeled yet.')
  }

  if (federalTaxYear.usedFallback) {
    unsupportedCategories.add(
      `Tax year ${taxYearNumber} is using ${federalTaxYear.resolvedYear} federal brackets and standard deductions until exact tables are added.`,
    )
  }

  const assumptions = [
    `Federal liability uses the ${federalTaxYear.resolvedYear} IRS ordinary tax brackets and ${filingStatus.replaceAll('-', ' ')} standard deduction.`,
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
    grossIncomeCents,
    federalPaymentsCents,
    statePaymentsCents,
    deductionsAndAdjustmentsCents,
    creditsCents,
    projectedFederalLiabilityCents,
    projectedStateLiabilityCents,
    projectedTotalLiabilityCents,
    projectedRefundOrDueCents,
    federalSummary: {
      liabilityCents: federalLiabilityCents,
      paymentsCents: federalPaymentsCents,
      deductionsAndAdjustmentsCents: federalDeductionsAndAdjustmentsCents,
      creditsCents: federalCreditsCents,
      refundOrDueCents: federalPaymentsCents - federalLiabilityCents,
    },
    federalBreakdown,
    stateSummaries,
    unsupportedItems: [...unsupportedCategories],
    assumptions,
  }
}
