import type { TaxProfileInput } from '../schemas/tax-profile'
import type { TaxProfileRecord } from '../types'

import { eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { taxYearProfile } from '@/shared/db/schema'

export async function getTaxProfile(taxYearId: string) {
  const existing = await db
    .select({
      filingStatus: taxYearProfile.filingStatus,
      federalTaxResidence: taxYearProfile.federalTaxResidence,
      visaCategory: taxYearProfile.visaCategory,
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
    federalTaxResidence: existing[0].federalTaxResidence ?? undefined,
    visaCategory: existing[0].visaCategory ?? undefined,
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
    federalTaxResidence: input.federalTaxResidence ?? null,
    visaCategory: input.visaCategory ?? null,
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
        federalTaxResidence: record.federalTaxResidence,
        visaCategory: record.visaCategory,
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
