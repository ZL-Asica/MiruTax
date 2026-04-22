import { describe, expect, it } from 'vitest'

import {
  estimateStateTaxLiabilityCents,
  getActiveResidenceStateCode,
  getLatestStateTaxProfile,
  getLatestStateTaxProfilesByState,
  getResidencyStateDefaults,
  resolveStateCodeForEvent,
} from './state-context'

describe('state context helpers', () => {
  const basePeriods = [
    {
      id: 'state-1',
      taxYearId: 'year-1',
      jurisdiction: 'state' as const,
      status: 'resident',
      stateCode: 'IL',
      sourceStateCode: 'GA',
      startDate: new Date('2026-01-01T12:00:00.000Z'),
      endDate: new Date('2026-12-31T12:00:00.000Z'),
      stateTaxTreatment: 'flat' as const,
      stateStandardDeductionCents: 1_000_00,
      stateFlatRateBasisPoints: 495,
      stateCapitalGainsRateBasisPoints: undefined,
      createdAt: new Date('2026-01-01T12:00:00.000Z'),
      updatedAt: new Date('2026-01-01T12:00:00.000Z'),
    },
  ]

  it('derives home and work defaults from the latest state row', () => {
    expect(getResidencyStateDefaults(basePeriods)).toEqual({
      homeState: 'IL',
      workState: 'GA',
      sourceState: 'GA',
    })
  })

  it('falls back to the residence state when no source override is present', () => {
    const result = getResidencyStateDefaults([
      {
        ...basePeriods[0],
        sourceStateCode: undefined,
      },
    ])

    expect(result).toEqual({
      homeState: 'IL',
      workState: 'IL',
      sourceState: 'IL',
    })
  })

  it('uses the stored state tax profile for flat-rate estimates', () => {
    expect(getLatestStateTaxProfile(basePeriods)).toMatchObject({
      stateCode: 'IL',
      sourceStateCode: 'GA',
      stateTaxTreatment: 'flat',
    })

    expect(estimateStateTaxLiabilityCents({
      periods: basePeriods,
      taxableIncomeCents: 10_000_00,
      preferentialIncomeCents: 2_500_00,
    })).toBe(445_50)
  })

  it('supports capital-gains-only state treatment', () => {
    const periods = [
      {
        ...basePeriods[0],
        stateTaxTreatment: 'capital-gains-only' as const,
        stateFlatRateBasisPoints: undefined,
        stateCapitalGainsRateBasisPoints: 600,
      },
    ]

    expect(estimateStateTaxLiabilityCents({
      periods,
      taxableIncomeCents: 10_000_00,
      preferentialIncomeCents: 3_000_00,
    })).toBe(120_00)
  })

  it('resolves the active residence state for a dated event', () => {
    expect(getActiveResidenceStateCode(basePeriods, new Date('2026-05-01T12:00:00.000Z'))).toBe('IL')
    expect(resolveStateCodeForEvent({
      periods: basePeriods,
      eventDate: new Date('2026-05-01T12:00:00.000Z'),
    })).toBe('IL')
    expect(resolveStateCodeForEvent({
      periods: basePeriods,
      eventDate: new Date('2026-05-01T12:00:00.000Z'),
      sourceStateCode: 'CA',
    })).toBe('CA')
  })

  it('returns one latest state tax profile per state', () => {
    const profiles = getLatestStateTaxProfilesByState([
      ...basePeriods,
      {
        ...basePeriods[0],
        id: 'state-2',
        stateCode: 'CA',
        sourceStateCode: 'CA',
        updatedAt: new Date('2026-06-01T12:00:00.000Z'),
      },
    ])

    expect(profiles.map(profile => profile.stateCode)).toEqual(['CA', 'IL'])
  })
})
