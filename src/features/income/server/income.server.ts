import type { CreateIncomeEventInput } from '../schemas/income-event'

import { and, desc, eq } from 'drizzle-orm'

import { db } from '@/shared/db'
import { incomeEvent } from '@/shared/db/schema'

export async function listIncomeEvents(taxYearId: string) {
  const records = await db
    .select()
    .from(incomeEvent)
    .where(eq(incomeEvent.taxYearId, taxYearId))
    .orderBy(desc(incomeEvent.eventDate), desc(incomeEvent.createdAt))

  return records.map(record => ({
    ...record,
    acquiredDate: record.acquiredDate ?? undefined,
    sourceState: record.sourceState ?? undefined,
    qualifiedDividendAmountCents: record.qualifiedDividendAmountCents ?? undefined,
    federalWithholdingCents: record.federalWithholdingCents ?? undefined,
    stateWithholdingCents: record.stateWithholdingCents ?? undefined,
    socialSecurityTaxCents: record.socialSecurityTaxCents ?? undefined,
    medicareTaxCents: record.medicareTaxCents ?? undefined,
    description: record.description ?? undefined,
    notes: record.notes ?? undefined,
  }))
}

export async function createIncomeEvent(
  taxYearId: string,
  input: CreateIncomeEventInput,
) {
  const now = new Date()
  const record = {
    id: crypto.randomUUID(),
    taxYearId,
    category: input.category,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    acquiredDate: input.acquiredDate ?? null,
    sourceState: input.sourceState ?? null,
    qualifiedDividendAmountCents: input.qualifiedDividendAmountCents ?? null,
    federalWithholdingCents: input.federalWithholdingCents ?? null,
    stateWithholdingCents: input.stateWithholdingCents ?? null,
    socialSecurityTaxCents: input.socialSecurityTaxCents ?? null,
    medicareTaxCents: input.medicareTaxCents ?? null,
    isFicaExempt: input.isFicaExempt,
    description: input.description ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(incomeEvent).values(record)

  return {
    ...record,
    acquiredDate: input.acquiredDate,
    sourceState: input.sourceState,
    qualifiedDividendAmountCents: input.qualifiedDividendAmountCents,
    federalWithholdingCents: input.federalWithholdingCents,
    stateWithholdingCents: input.stateWithholdingCents,
    socialSecurityTaxCents: input.socialSecurityTaxCents,
    medicareTaxCents: input.medicareTaxCents,
    description: input.description,
    notes: input.notes,
  }
}

export async function updateIncomeEvent(
  taxYearId: string,
  eventId: string,
  input: CreateIncomeEventInput,
) {
  const now = new Date()
  const existing = await db
    .select({
      createdAt: incomeEvent.createdAt,
    })
    .from(incomeEvent)
    .where(and(eq(incomeEvent.taxYearId, taxYearId), eq(incomeEvent.id, eventId)))
    .limit(1)

  if (existing[0] === undefined) {
    throw new Error('Income entry not found.')
  }

  await db
    .update(incomeEvent)
    .set({
      category: input.category,
      amountCents: input.amountCents,
      eventDate: input.eventDate,
      acquiredDate: input.acquiredDate ?? null,
      sourceState: input.sourceState ?? null,
      qualifiedDividendAmountCents: input.qualifiedDividendAmountCents ?? null,
      federalWithholdingCents: input.federalWithholdingCents ?? null,
      stateWithholdingCents: input.stateWithholdingCents ?? null,
      socialSecurityTaxCents: input.socialSecurityTaxCents ?? null,
      medicareTaxCents: input.medicareTaxCents ?? null,
      isFicaExempt: input.isFicaExempt,
      description: input.description ?? null,
      notes: input.notes ?? null,
      updatedAt: now,
    })
    .where(and(eq(incomeEvent.taxYearId, taxYearId), eq(incomeEvent.id, eventId)))

  return {
    id: eventId,
    taxYearId,
    category: input.category,
    amountCents: input.amountCents,
    eventDate: input.eventDate,
    acquiredDate: input.acquiredDate,
    sourceState: input.sourceState,
    qualifiedDividendAmountCents: input.qualifiedDividendAmountCents,
    federalWithholdingCents: input.federalWithholdingCents,
    stateWithholdingCents: input.stateWithholdingCents,
    socialSecurityTaxCents: input.socialSecurityTaxCents,
    medicareTaxCents: input.medicareTaxCents,
    isFicaExempt: input.isFicaExempt,
    description: input.description,
    notes: input.notes,
    createdAt: existing[0].createdAt,
    updatedAt: now,
  }
}

export async function deleteIncomeEvent(taxYearId: string, eventId: string) {
  await db
    .delete(incomeEvent)
    .where(and(eq(incomeEvent.taxYearId, taxYearId), eq(incomeEvent.id, eventId)))
}
