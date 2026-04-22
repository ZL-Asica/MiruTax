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
    sourceState: record.sourceState ?? undefined,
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
    sourceState: input.sourceState ?? null,
    description: input.description ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(incomeEvent).values(record)

  return {
    ...record,
    sourceState: input.sourceState,
    description: input.description,
    notes: input.notes,
  }
}

export async function deleteIncomeEvent(taxYearId: string, eventId: string) {
  await db
    .delete(incomeEvent)
    .where(and(eq(incomeEvent.taxYearId, taxYearId), eq(incomeEvent.id, eventId)))
}
