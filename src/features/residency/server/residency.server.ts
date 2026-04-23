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
    sourceStateCode: record.sourceStateCode ?? undefined,
    stateTaxTreatment: record.stateTaxTreatment ?? undefined,
    stateStandardDeductionCents: record.stateStandardDeductionCents ?? undefined,
    stateFlatRateBasisPoints: record.stateFlatRateBasisPoints ?? undefined,
    stateCapitalGainsRateBasisPoints: record.stateCapitalGainsRateBasisPoints ?? undefined,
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
    sourceStateCode: input.sourceStateCode ?? null,
    startDate: input.startDate,
    endDate: input.endDate,
    stateTaxTreatment: input.stateTaxTreatment ?? null,
    stateStandardDeductionCents: input.stateStandardDeductionCents ?? null,
    stateFlatRateBasisPoints: input.stateFlatRateBasisPoints ?? null,
    stateCapitalGainsRateBasisPoints: input.stateCapitalGainsRateBasisPoints ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(residencyPeriod).values(record)

  return {
    ...record,
    stateCode: input.stateCode,
    sourceStateCode: input.sourceStateCode,
    stateTaxTreatment: input.stateTaxTreatment,
    stateStandardDeductionCents: input.stateStandardDeductionCents,
    stateFlatRateBasisPoints: input.stateFlatRateBasisPoints,
    stateCapitalGainsRateBasisPoints: input.stateCapitalGainsRateBasisPoints,
    notes: input.notes,
  }
}

export async function updateResidencyPeriod(
  taxYearId: string,
  periodId: string,
  input: CreateResidencyPeriodInput,
) {
  const now = new Date()
  const existing = await db
    .select({
      createdAt: residencyPeriod.createdAt,
    })
    .from(residencyPeriod)
    .where(
      and(
        eq(residencyPeriod.taxYearId, taxYearId),
        eq(residencyPeriod.id, periodId),
      ),
    )
    .limit(1)

  if (existing[0] === undefined) {
    throw new Error('Residency period not found.')
  }

  await db
    .update(residencyPeriod)
    .set({
      jurisdiction: input.jurisdiction,
      status: input.status,
      stateCode: input.stateCode ?? null,
      sourceStateCode: input.sourceStateCode ?? null,
      startDate: input.startDate,
      endDate: input.endDate,
      stateTaxTreatment: input.stateTaxTreatment ?? null,
      stateStandardDeductionCents: input.stateStandardDeductionCents ?? null,
      stateFlatRateBasisPoints: input.stateFlatRateBasisPoints ?? null,
      stateCapitalGainsRateBasisPoints: input.stateCapitalGainsRateBasisPoints ?? null,
      notes: input.notes ?? null,
      updatedAt: now,
    })
    .where(
      and(
        eq(residencyPeriod.taxYearId, taxYearId),
        eq(residencyPeriod.id, periodId),
      ),
    )

  return {
    id: periodId,
    taxYearId,
    jurisdiction: input.jurisdiction,
    status: input.status,
    stateCode: input.stateCode,
    sourceStateCode: input.sourceStateCode,
    startDate: input.startDate,
    endDate: input.endDate,
    stateTaxTreatment: input.stateTaxTreatment,
    stateStandardDeductionCents: input.stateStandardDeductionCents,
    stateFlatRateBasisPoints: input.stateFlatRateBasisPoints,
    stateCapitalGainsRateBasisPoints: input.stateCapitalGainsRateBasisPoints,
    notes: input.notes,
    createdAt: existing[0].createdAt,
    updatedAt: now,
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
