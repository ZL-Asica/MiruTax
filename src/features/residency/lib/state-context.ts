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

function isDateWithinPeriod(date: Date, period: ResidencyPeriodRecord) {
  const value = date.getTime()

  return value >= period.startDate.getTime() && value <= period.endDate.getTime()
}

export function listStateResidencyPeriods(periods: ResidencyPeriodRecord[]) {
  return periods
    .filter(period => period.jurisdiction === 'state' && period.stateCode !== undefined)
    .sort(comparePeriods)
}

export function getLatestStateResidencyPeriod(periods: ResidencyPeriodRecord[]) {
  return listStateResidencyPeriods(periods)[0]
}

export function getLatestStateTaxProfile(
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

export function getLatestStateTaxProfilesByState(
  periods: ResidencyPeriodRecord[],
) {
  const profiles = new Map<string, ResidencyStateTaxProfile>()

  for (const period of listStateResidencyPeriods(periods)) {
    if (
      period.stateCode === undefined
      || period.stateCode.length === 0
      || period.stateTaxTreatment === undefined
      || profiles.has(period.stateCode)
    ) {
      continue
    }

    profiles.set(period.stateCode, {
      stateCode: period.stateCode,
      sourceStateCode: period.sourceStateCode,
      stateTaxTreatment: period.stateTaxTreatment,
      stateStandardDeductionCents: period.stateStandardDeductionCents,
      stateFlatRateBasisPoints: period.stateFlatRateBasisPoints,
      stateCapitalGainsRateBasisPoints: period.stateCapitalGainsRateBasisPoints,
    })
  }

  return [...profiles.values()].sort((left, right) => left.stateCode.localeCompare(right.stateCode))
}

export function getStateCodes(periods: ResidencyPeriodRecord[]) {
  return [...new Set(
    listStateResidencyPeriods(periods)
      .map(period => period.stateCode)
      .filter((stateCode): stateCode is string => stateCode !== undefined && stateCode.length > 0),
  )].sort((left, right) => left.localeCompare(right))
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

export function getActiveResidenceStatePeriod(
  periods: ResidencyPeriodRecord[],
  eventDate: Date,
) {
  return listStateResidencyPeriods(periods).find(period =>
    period.status !== 'nonresident'
    && isDateWithinPeriod(eventDate, period),
  ) ?? null
}

export function getActiveResidenceStateCode(
  periods: ResidencyPeriodRecord[],
  eventDate: Date,
) {
  return getActiveResidenceStatePeriod(periods, eventDate)?.stateCode
}

export function resolveStateCodeForEvent({
  periods,
  eventDate,
  sourceStateCode,
}: {
  periods: ResidencyPeriodRecord[]
  eventDate: Date
  sourceStateCode?: string
}) {
  if (sourceStateCode !== undefined && sourceStateCode.length > 0) {
    return sourceStateCode
  }

  return getActiveResidenceStateCode(periods, eventDate)
}

export function estimateStateTaxLiabilityForProfile({
  profile,
  taxableIncomeCents,
  preferentialIncomeCents,
}: {
  profile: ResidencyStateTaxProfile
  taxableIncomeCents: number
  preferentialIncomeCents: number
}) {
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

export function estimateStateTaxLiabilityCents({
  periods,
  taxableIncomeCents,
  preferentialIncomeCents,
}: {
  periods: ResidencyPeriodRecord[]
  taxableIncomeCents: number
  preferentialIncomeCents: number
}) {
  const profile = getLatestStateTaxProfile(periods)

  if (profile === null) {
    return 0
  }

  return estimateStateTaxLiabilityForProfile({
    profile,
    taxableIncomeCents,
    preferentialIncomeCents,
  })
}
