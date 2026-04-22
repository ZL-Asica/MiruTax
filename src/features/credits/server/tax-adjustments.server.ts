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
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(taxAdjustment).values(record)

  return {
    ...record,
    notes: input.notes,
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
