import { describe, expect, it } from 'vitest'

import {
  calculateSubstantialPresenceTest,
  deriveFederalTaxResidence,
  formatWeightedDays,
  getFederalTaxResidenceReason,
} from './federal-tax-residence'

describe('federal tax residence helpers', () => {
  it('calculates the weighted substantial presence total', () => {
    const result = calculateSubstantialPresenceTest({
      daysCurrentYear: 120,
      daysPriorYear: 90,
      daysSecondPriorYear: 180,
    })

    expect(result.weightedDays).toBe(180)
    expect(result.meetsThirtyOneDayRule).toBe(true)
    expect(result.meetsOneHundredEightyThreeDayRule).toBe(false)
    expect(result.passes).toBe(false)
  })

  it('derives residence from citizenship, green card, and the substantial presence test', () => {
    expect(deriveFederalTaxResidence({
      citizenshipStatus: 'us-citizen',
      hasGreenCard: false,
      daysCurrentYear: 0,
      daysPriorYear: 0,
      daysSecondPriorYear: 0,
    })).toBe('us-citizen')

    expect(deriveFederalTaxResidence({
      citizenshipStatus: 'alien',
      hasGreenCard: true,
      daysCurrentYear: 0,
      daysPriorYear: 0,
      daysSecondPriorYear: 0,
    })).toBe('ra')

    expect(deriveFederalTaxResidence({
      citizenshipStatus: 'alien',
      hasGreenCard: false,
      daysCurrentYear: 183,
      daysPriorYear: 0,
      daysSecondPriorYear: 0,
    })).toBe('ra')

    expect(deriveFederalTaxResidence({
      citizenshipStatus: 'alien',
      hasGreenCard: false,
      daysCurrentYear: 30,
      daysPriorYear: 365,
      daysSecondPriorYear: 365,
    })).toBe('nra')
  })

  it('explains which test controlled the result', () => {
    expect(getFederalTaxResidenceReason({
      citizenshipStatus: 'alien',
      hasGreenCard: true,
      daysCurrentYear: 0,
      daysPriorYear: 0,
      daysSecondPriorYear: 0,
    })).toContain('Green card test met')

    expect(getFederalTaxResidenceReason({
      citizenshipStatus: 'alien',
      hasGreenCard: false,
      daysCurrentYear: 183,
      daysPriorYear: 0,
      daysSecondPriorYear: 0,
    })).toContain('Substantial presence test met')
  })

  it('formats weighted days without trailing decimals when not needed', () => {
    expect(formatWeightedDays(183)).toBe('183')
    expect(formatWeightedDays(182.5)).toBe('182.5')
  })
})
