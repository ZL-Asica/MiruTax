import type { TaxProfileInput } from '../schemas/tax-profile'
import type { TaxProfileRecord } from '../types'

interface TaxProfileTimestamps {
  createdAt: Date
  updatedAt: Date
}

/**
 * Preserves the original creation timestamp across profile updates while still
 * stamping every write with the current update time.
 */
export function resolveTaxProfileTimestamps(input: {
  existingCreatedAt?: Date
  now: Date
}): TaxProfileTimestamps {
  return {
    createdAt: input.existingCreatedAt ?? input.now,
    updatedAt: input.now,
  }
}

export function buildTaxProfilePersistenceRecord(input: {
  taxYearId: string
  profile: TaxProfileInput
  timestamps: TaxProfileTimestamps
}) {
  return {
    taxYearId: input.taxYearId,
    filingStatus: input.profile.filingStatus ?? null,
    citizenshipStatus: input.profile.citizenshipStatus ?? null,
    federalTaxResidence: input.profile.federalTaxResidence ?? null,
    hasGreenCard: input.profile.hasGreenCard,
    visaCategory: input.profile.visaCategory ?? null,
    isStudent: input.profile.isStudent,
    substantialPresenceDaysCurrentYear: input.profile.substantialPresenceDaysCurrentYear,
    substantialPresenceDaysPriorYear: input.profile.substantialPresenceDaysPriorYear,
    substantialPresenceDaysSecondPriorYear: input.profile.substantialPresenceDaysSecondPriorYear,
    createdAt: input.timestamps.createdAt,
    updatedAt: input.timestamps.updatedAt,
  }
}

export function buildSavedTaxProfileRecord(input: {
  profile: TaxProfileInput
  timestamps: TaxProfileTimestamps
}): TaxProfileRecord {
  return {
    ...input.profile,
    createdAt: input.timestamps.createdAt,
    updatedAt: input.timestamps.updatedAt,
  }
}
