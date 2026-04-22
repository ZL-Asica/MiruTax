import type { CreateTaxPaymentInput } from '../schemas/tax-payment'

import { and, desc, eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { taxPayment } from '@/shared/db/schema'

export async function listTaxPayments(taxYearId: string) {
  const records = await db
    .select()
    .from(taxPayment)
    .where(eq(taxPayment.taxYearId, taxYearId))
    .orderBy(desc(taxPayment.eventDate), desc(taxPayment.createdAt))

  return records.map(record => ({
    ...record,
    stateCode: record.stateCode ?? undefined,
    label: record.label ?? undefined,
    notes: record.notes ?? undefined,
  }))
}

export async function createTaxPayment(
  taxYearId: string,
  input: CreateTaxPaymentInput,
) {
  const now = new Date()
  const record = {
    id: crypto.randomUUID(),
    taxYearId,
    type: input.type,
    jurisdiction: input.jurisdiction,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    stateCode: input.stateCode ?? null,
    label: input.label ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(taxPayment).values(record)

  return {
    ...record,
    stateCode: input.stateCode,
    label: input.label,
    notes: input.notes,
  }
}

export async function updateTaxPayment(
  taxYearId: string,
  paymentId: string,
  input: CreateTaxPaymentInput,
) {
  const now = new Date()
  const existing = await db
    .select({
      createdAt: taxPayment.createdAt,
    })
    .from(taxPayment)
    .where(and(eq(taxPayment.taxYearId, taxYearId), eq(taxPayment.id, paymentId)))
    .limit(1)

  if (existing[0] === undefined) {
    throw new Error('Tax payment not found.')
  }

  await db
    .update(taxPayment)
    .set({
      type: input.type,
      jurisdiction: input.jurisdiction,
      amountCents: input.amountCents,
      eventDate: input.eventDate,
      stateCode: input.stateCode ?? null,
      label: input.label ?? null,
      notes: input.notes ?? null,
      updatedAt: now,
    })
    .where(and(eq(taxPayment.taxYearId, taxYearId), eq(taxPayment.id, paymentId)))

  return {
    id: paymentId,
    taxYearId,
    type: input.type,
    jurisdiction: input.jurisdiction,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    stateCode: input.stateCode,
    label: input.label,
    notes: input.notes,
    createdAt: existing[0].createdAt,
    updatedAt: now,
  }
}

export async function deleteTaxPayment(taxYearId: string, paymentId: string) {
  await db
    .delete(taxPayment)
    .where(and(eq(taxPayment.taxYearId, taxYearId), eq(taxPayment.id, paymentId)))
}
