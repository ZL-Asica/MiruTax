import type { CitizenshipStatus, FederalTaxResidence } from '../types'

interface SubstantialPresenceInput {
  daysCurrentYear?: number
  daysPriorYear?: number
  daysSecondPriorYear?: number
}

interface FederalTaxResidenceInput extends SubstantialPresenceInput {
  citizenshipStatus?: CitizenshipStatus
  hasGreenCard?: boolean
}

export interface SubstantialPresenceTestResult {
  daysCurrentYear: number
  daysPriorYear: number
  daysSecondPriorYear: number
  weightedDays: number
  meetsThirtyOneDayRule: boolean
  meetsOneHundredEightyThreeDayRule: boolean
  passes: boolean
}

function normalizeDayCount(value: number | undefined) {
  return Number.isFinite(value) ? Math.max(0, Math.trunc(value ?? 0)) : 0
}

export function calculateSubstantialPresenceTest(
  input: SubstantialPresenceInput,
): SubstantialPresenceTestResult {
  const daysCurrentYear = normalizeDayCount(input.daysCurrentYear)
  const daysPriorYear = normalizeDayCount(input.daysPriorYear)
  const daysSecondPriorYear = normalizeDayCount(input.daysSecondPriorYear)
  const weightedDays = daysCurrentYear
    + (daysPriorYear / 3)
    + (daysSecondPriorYear / 6)
  const meetsThirtyOneDayRule = daysCurrentYear >= 31
  const meetsOneHundredEightyThreeDayRule = weightedDays >= 183

  return {
    daysCurrentYear,
    daysPriorYear,
    daysSecondPriorYear,
    weightedDays,
    meetsThirtyOneDayRule,
    meetsOneHundredEightyThreeDayRule,
    passes: meetsThirtyOneDayRule && meetsOneHundredEightyThreeDayRule,
  }
}

export function deriveFederalTaxResidence(
  input: FederalTaxResidenceInput,
): FederalTaxResidence | undefined {
  switch (input.citizenshipStatus) {
    case 'us-citizen':
      return 'us-citizen'
    case 'pr-resident':
      return 'pr-resident'
    case undefined:
      return undefined
    case 'alien':
      break
  }

  if (input.hasGreenCard) {
    return 'ra'
  }

  return calculateSubstantialPresenceTest({
    daysCurrentYear: input.daysCurrentYear,
    daysPriorYear: input.daysPriorYear,
    daysSecondPriorYear: input.daysSecondPriorYear,
  }).passes
    ? 'ra'
    : 'nra'
}

export function getFederalTaxResidenceReason(
  input: FederalTaxResidenceInput,
) {
  const substantialPresence = calculateSubstantialPresenceTest({
    daysCurrentYear: input.daysCurrentYear,
    daysPriorYear: input.daysPriorYear,
    daysSecondPriorYear: input.daysSecondPriorYear,
  })

  switch (input.citizenshipStatus) {
    case 'us-citizen':
      return 'U.S. citizen status controls the federal tax identity for this return.'
    case 'pr-resident':
      return 'Puerto Rico resident status controls the federal tax identity for this return.'
    case undefined:
      return 'Choose a citizenship status so the federal tax identity can be derived.'
    case 'alien':
      if (input.hasGreenCard) {
        return 'Green card test met, so this tax year defaults to resident alien treatment.'
      }

      if (substantialPresence.passes) {
        return 'Substantial presence test met with at least 31 current-year days and a weighted three-year total of 183 days or more.'
      }

      return 'Substantial presence test not met, so this tax year defaults to nonresident alien treatment.'
  }
}

export function formatWeightedDays(value: number) {
  return Number.isInteger(value)
    ? `${value}`
    : value.toFixed(1)
}
