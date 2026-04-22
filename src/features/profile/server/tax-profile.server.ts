import type { TaxProfileInput } from '../schemas/tax-profile'
import type { TaxProfileRecord } from '../types'

import { eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { taxProfile } from '@/shared/db/schema'

export async function getTaxProfile(userId: string) {
  const existing = await db
    .select({
      filingStatus: taxProfile.filingStatus,
      federalTaxResidence: taxProfile.federalTaxResidence,
      visaCategory: taxProfile.visaCategory,
      homeState: taxProfile.homeState,
      workState: taxProfile.workState,
      createdAt: taxProfile.createdAt,
      updatedAt: taxProfile.updatedAt,
    })
    .from(taxProfile)
    .where(eq(taxProfile.userId, userId))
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
  userId: string,
  input: TaxProfileInput,
): Promise<TaxProfileRecord> {
  const now = new Date()

  const record = {
    userId,
    filingStatus: input.filingStatus ?? null,
    federalTaxResidence: input.federalTaxResidence ?? null,
    visaCategory: input.visaCategory ?? null,
    homeState: input.homeState ?? null,
    workState: input.workState ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db
    .insert(taxProfile)
    .values(record)
    .onConflictDoUpdate({
      target: taxProfile.userId,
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
    updatedAt: now,
  }
}
