import type { ResidencyPeriodRecord, StateTaxTreatment } from '@/features/residency/types'

export interface ResidencyStateDefaults {
  homeState?: string
  workState?: string
  sourceState?: string
}

export interface ResidencyStateTaxProfile {
  stateCode: string
  sourceStateCode?: string
  stateTaxTreatment: StateTaxTreatment
  stateStandardDeductionCents?: number
  stateFlatRateBasisPoints?: number
  stateCapitalGainsRateBasisPoints?: number
}

function comparePeriods(left: ResidencyPeriodRecord, right: ResidencyPeriodRecord) {
  const startDiff = right.startDate.getTime() - left.startDate.getTime()

  if (startDiff !== 0) {
    return startDiff
  }

  const endDiff = right.endDate.getTime() - left.endDate.getTime()

  if (endDiff !== 0) {
    return endDiff
  }

  return right.updatedAt.getTime() - left.updatedAt.getTime()
}

export function getLatestStateResidencyPeriod(periods: ResidencyPeriodRecord[]) {
  return periods
    .filter(period => period.jurisdiction === 'state' && period.stateCode !== undefined)
    .sort(comparePeriods)[0]
}

export function getResidencyStateDefaults(
  periods: ResidencyPeriodRecord[],
): ResidencyStateDefaults {
  const latest = getLatestStateResidencyPeriod(periods)

  if (latest?.stateCode === undefined || latest.stateCode.length === 0) {
    return {}
  }

  const sourceState = latest.sourceStateCode ?? latest.stateCode

  return {
    homeState: latest.stateCode,
    workState: sourceState,
    sourceState,
  }
}

export function getResidencyStateTaxProfile(
  periods: ResidencyPeriodRecord[],
): ResidencyStateTaxProfile | null {
  const latest = getLatestStateResidencyPeriod(periods)

  if (
    latest?.stateCode === undefined
    || latest.stateCode.length === 0
    || latest.stateTaxTreatment === undefined
  ) {
    return null
  }

  return {
    stateCode: latest.stateCode,
    sourceStateCode: latest.sourceStateCode,
    stateTaxTreatment: latest.stateTaxTreatment,
    stateStandardDeductionCents: latest.stateStandardDeductionCents,
    stateFlatRateBasisPoints: latest.stateFlatRateBasisPoints,
    stateCapitalGainsRateBasisPoints: latest.stateCapitalGainsRateBasisPoints,
  }
}

export function estimateStateTaxLiabilityCents({
  periods,
  taxableIncomeCents,
  preferentialIncomeCents,
}: {
  periods: ResidencyPeriodRecord[]
  taxableIncomeCents: number
  preferentialIncomeCents: number
}) {
  const profile = getResidencyStateTaxProfile(periods)

  if (profile === null) {
    return 0
  }

  const standardDeductionCents = profile.stateStandardDeductionCents ?? 0
  const generalTaxableIncomeCents = Math.max(taxableIncomeCents - standardDeductionCents, 0)
  const preferentialTaxableIncomeCents = Math.max(
    preferentialIncomeCents - standardDeductionCents,
    0,
  )

  switch (profile.stateTaxTreatment) {
    case 'no-income-tax':
      return 0
    case 'flat':
    case 'custom':
      return Math.round(
        generalTaxableIncomeCents * ((profile.stateFlatRateBasisPoints ?? 0) / 10_000),
      )
    case 'capital-gains-only':
      return Math.round(
        preferentialTaxableIncomeCents * ((profile.stateCapitalGainsRateBasisPoints ?? 0) / 10_000),
      )
    case 'graduated':
      return Math.round(generalTaxableIncomeCents * 0.0475)
  }
}
