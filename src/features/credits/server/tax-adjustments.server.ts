import type { CreateTaxAdjustmentInput } from '../schemas/tax-adjustment'

import { and, desc, eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { taxAdjustment } from '@/shared/db/schema'

export async function listTaxAdjustments(taxYearId: string) {
  const records = await db
    .select()
    .from(taxAdjustment)
    .where(eq(taxAdjustment.taxYearId, taxYearId))
    .orderBy(desc(taxAdjustment.eventDate), desc(taxAdjustment.createdAt))

  return records.map(record => ({
    ...record,
    stateCode: record.stateCode ?? undefined,
    notes: record.notes ?? undefined,
  }))
}

export async function createTaxAdjustment(
  taxYearId: string,
  input: CreateTaxAdjustmentInput,
) {
  const now = new Date()
  const record = {
    id: crypto.randomUUID(),
    taxYearId,
    kind: input.kind,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    label: input.label,
    appliesToFederal: input.appliesToFederal,
    stateScope: input.stateScope,
    stateCode: input.stateCode ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(taxAdjustment).values(record)

  return {
    ...record,
    stateCode: input.stateCode,
    notes: input.notes,
  }
}

export async function updateTaxAdjustment(
  taxYearId: string,
  adjustmentId: string,
  input: CreateTaxAdjustmentInput,
) {
  const now = new Date()
  const existing = await db
    .select({
      createdAt: taxAdjustment.createdAt,
    })
    .from(taxAdjustment)
    .where(
      and(
        eq(taxAdjustment.taxYearId, taxYearId),
        eq(taxAdjustment.id, adjustmentId),
      ),
    )
    .limit(1)

  if (existing[0] === undefined) {
    throw new Error('Tax adjustment not found.')
  }

  await db
    .update(taxAdjustment)
    .set({
      kind: input.kind,
      amountCents: input.amountCents,
      eventDate: input.eventDate,
      label: input.label,
      appliesToFederal: input.appliesToFederal,
      stateScope: input.stateScope,
      stateCode: input.stateCode ?? null,
      notes: input.notes ?? null,
      updatedAt: now,
    })
    .where(
      and(
        eq(taxAdjustment.taxYearId, taxYearId),
        eq(taxAdjustment.id, adjustmentId),
      ),
    )

  return {
    id: adjustmentId,
    taxYearId,
    kind: input.kind,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    label: input.label,
    appliesToFederal: input.appliesToFederal,
    stateScope: input.stateScope,
    stateCode: input.stateCode,
    notes: input.notes,
    createdAt: existing[0].createdAt,
    updatedAt: now,
  }
}

export async function deleteTaxAdjustment(
  taxYearId: string,
  adjustmentId: string,
) {
  await db
    .delete(taxAdjustment)
    .where(
      and(
        eq(taxAdjustment.taxYearId, taxYearId),
        eq(taxAdjustment.id, adjustmentId),
      ),
    )
}
