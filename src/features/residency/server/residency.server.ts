import type { CreateResidencyPeriodInput } from '../schemas/residency-period'

import { and, asc, eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { residencyPeriod } from '@/shared/db/schema'

export async function listResidencyPeriods(taxYearId: string) {
  const records = await db
    .select()
    .from(residencyPeriod)
    .where(eq(residencyPeriod.taxYearId, taxYearId))
    .orderBy(asc(residencyPeriod.startDate), asc(residencyPeriod.endDate))

  return records.map(record => ({
    ...record,
    stateCode: record.stateCode ?? undefined,
    notes: record.notes ?? undefined,
  }))
}

export async function createResidencyPeriod(
  taxYearId: string,
  input: CreateResidencyPeriodInput,
) {
  const now = new Date()
  const record = {
    id: crypto.randomUUID(),
    taxYearId,
    jurisdiction: input.jurisdiction,
    status: input.status,
    stateCode: input.stateCode ?? null,
    startDate: input.startDate,
    endDate: input.endDate,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(residencyPeriod).values(record)

  return {
    ...record,
    stateCode: input.stateCode,
    notes: input.notes,
  }
}

export async function deleteResidencyPeriod(
  taxYearId: string,
  periodId: string,
) {
  await db
    .delete(residencyPeriod)
    .where(
      and(
        eq(residencyPeriod.taxYearId, taxYearId),
        eq(residencyPeriod.id, periodId),
      ),
    )
}
