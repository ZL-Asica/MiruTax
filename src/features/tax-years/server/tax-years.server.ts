import type { CreateTaxYearInput } from '../schemas/tax-year'

import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/shared/db'

import { taxYear } from '@/shared/db/schema'

export async function listTaxYears(userId: string) {
  return db
    .select({
      id: taxYear.id,
      year: taxYear.year,
      label: taxYear.label,
      status: taxYear.status,
      createdAt: taxYear.createdAt,
      updatedAt: taxYear.updatedAt,
    })
    .from(taxYear)
    .where(eq(taxYear.userId, userId))
    .orderBy(desc(taxYear.year))
}

export async function createTaxYear(userId: string, input: CreateTaxYearInput) {
  const existing = await db
    .select({
      id: taxYear.id,
      year: taxYear.year,
      label: taxYear.label,
      status: taxYear.status,
      createdAt: taxYear.createdAt,
      updatedAt: taxYear.updatedAt,
    })
    .from(taxYear)
    .where(and(eq(taxYear.userId, userId), eq(taxYear.year, input.year)))
    .limit(1)

  if (existing.length > 0) {
    throw new Error(`A workspace for ${input.year} already exists.`)
  }

  const record = {
    id: crypto.randomUUID(),
    userId,
    year: input.year,
    label: input.label ?? `${input.year} Tax Year`,
    status: 'planning' as const,
  }

  await db.insert(taxYear).values(record)

  return {
    ...record,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}
