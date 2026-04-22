import type { TaxProfileInput } from '../schemas/tax-profile'
import type { TaxProfileRecord } from '../types'

import { eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { taxYearProfile } from '@/shared/db/schema'

export async function getTaxProfile(taxYearId: string) {
  const existing = await db
    .select({
      filingStatus: taxYearProfile.filingStatus,
      citizenshipStatus: taxYearProfile.citizenshipStatus,
      federalTaxResidence: taxYearProfile.federalTaxResidence,
      hasGreenCard: taxYearProfile.hasGreenCard,
      visaCategory: taxYearProfile.visaCategory,
      isStudent: taxYearProfile.isStudent,
      substantialPresenceDaysCurrentYear: taxYearProfile.substantialPresenceDaysCurrentYear,
      substantialPresenceDaysPriorYear: taxYearProfile.substantialPresenceDaysPriorYear,
      substantialPresenceDaysSecondPriorYear: taxYearProfile.substantialPresenceDaysSecondPriorYear,
      homeState: taxYearProfile.homeState,
      workState: taxYearProfile.workState,
      createdAt: taxYearProfile.createdAt,
      updatedAt: taxYearProfile.updatedAt,
    })
    .from(taxYearProfile)
    .where(eq(taxYearProfile.taxYearId, taxYearId))
    .limit(1)

  if (existing[0] === undefined) {
    return null
  }

  return {
    filingStatus: existing[0].filingStatus ?? undefined,
    citizenshipStatus: existing[0].citizenshipStatus ?? undefined,
    federalTaxResidence: existing[0].federalTaxResidence ?? undefined,
    hasGreenCard: existing[0].hasGreenCard ?? undefined,
    visaCategory: existing[0].visaCategory ?? undefined,
    isStudent: existing[0].isStudent ?? undefined,
    substantialPresenceDaysCurrentYear: existing[0].substantialPresenceDaysCurrentYear ?? undefined,
    substantialPresenceDaysPriorYear: existing[0].substantialPresenceDaysPriorYear ?? undefined,
    substantialPresenceDaysSecondPriorYear: existing[0].substantialPresenceDaysSecondPriorYear ?? undefined,
    homeState: existing[0].homeState ?? undefined,
    workState: existing[0].workState ?? undefined,
    createdAt: existing[0].createdAt,
    updatedAt: existing[0].updatedAt,
  }
}

export async function saveTaxProfile(
  taxYearId: string,
  input: TaxProfileInput,
): Promise<TaxProfileRecord> {
  const now = new Date()

  const record = {
    taxYearId,
    filingStatus: input.filingStatus ?? null,
    citizenshipStatus: input.citizenshipStatus ?? null,
    federalTaxResidence: input.federalTaxResidence ?? null,
    hasGreenCard: input.hasGreenCard,
    visaCategory: input.visaCategory ?? null,
    isStudent: input.isStudent,
    substantialPresenceDaysCurrentYear: input.substantialPresenceDaysCurrentYear,
    substantialPresenceDaysPriorYear: input.substantialPresenceDaysPriorYear,
    substantialPresenceDaysSecondPriorYear: input.substantialPresenceDaysSecondPriorYear,
    homeState: input.homeState ?? null,
    workState: input.workState ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db
    .insert(taxYearProfile)
    .values(record)
    .onConflictDoUpdate({
      target: taxYearProfile.taxYearId,
      set: {
        filingStatus: record.filingStatus,
        citizenshipStatus: record.citizenshipStatus,
        federalTaxResidence: record.federalTaxResidence,
        hasGreenCard: record.hasGreenCard,
        visaCategory: record.visaCategory,
        isStudent: record.isStudent,
        substantialPresenceDaysCurrentYear: record.substantialPresenceDaysCurrentYear,
        substantialPresenceDaysPriorYear: record.substantialPresenceDaysPriorYear,
        substantialPresenceDaysSecondPriorYear: record.substantialPresenceDaysSecondPriorYear,
        homeState: record.homeState,
        workState: record.workState,
        updatedAt: now,
      },
    })

  return {
    ...input,
    createdAt: now,
    updatedAt: now,
  }
}
