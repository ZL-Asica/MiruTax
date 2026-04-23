import { describe, expect, it } from 'vitest'

import {
  buildSavedTaxProfileRecord,
  resolveTaxProfileTimestamps,
} from './tax-profile.persistence'

describe('tax profile persistence helpers', () => {
  it('uses the existing createdAt timestamp when updating a profile', () => {
    const existingCreatedAt = new Date('2025-01-01T00:00:00.000Z')
    const now = new Date('2025-04-15T00:00:00.000Z')
    const timestamps = resolveTaxProfileTimestamps({
      existingCreatedAt,
      now,
    })

    expect(timestamps).toEqual({
      createdAt: existingCreatedAt,
      updatedAt: now,
    })
  })

  it('builds the saved record with preserved timestamps', () => {
    const createdAt = new Date('2025-01-01T00:00:00.000Z')
    const updatedAt = new Date('2025-04-15T00:00:00.000Z')

    expect(buildSavedTaxProfileRecord({
      profile: {
        filingStatus: 'single',
        citizenshipStatus: 'alien',
        federalTaxResidence: 'nra',
        hasGreenCard: false,
        visaCategory: 'f1',
        isStudent: true,
        substantialPresenceDaysCurrentYear: 20,
        substantialPresenceDaysPriorYear: 10,
        substantialPresenceDaysSecondPriorYear: 0,
      },
      timestamps: {
        createdAt,
        updatedAt,
      },
    })).toMatchObject({
      filingStatus: 'single',
      federalTaxResidence: 'nra',
      createdAt,
      updatedAt,
    })
  })
})
