import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

export function formatBasisPointsPercent(basisPoints: number) {
  return `${(basisPoints / 100).toFixed(2)}%`
}

export function formatRatePercent(rate: number) {
  return `${(rate * 100).toFixed(0)}%`
}

/**
 * Applies the current simplified preferential-rate model for qualified income.
 * This stays isolated so future year-specific capital-gains tables can replace it.
 */
export function getPreferentialFederalRate(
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

export function getQualifiedDividendCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents.map((event) => {
      if (event.category === 'qualified-dividends') {
        return event.amountCents
      }

      return event.qualifiedDividendAmountCents ?? 0
    }),
  )
}

export function getLongTermCapitalGainCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents
      .filter(event => event.category === 'long-term-capital-gains')
      .map(event => event.amountCents),
  )
}

export function getTaxExemptInterestCents(incomeEvents: IncomeEventRecord[]) {
  return sum(
    incomeEvents
      .filter(event => event.category === 'tax-exempt-interest')
      .map(event => event.amountCents),
  )
}
