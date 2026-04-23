import type { CreateTaxYearInput } from '../schemas/tax-year'

import { and, desc, eq, inArray, sql } from 'drizzle-orm'

import {
  applyTaxYearMetrics,
  createTaxYearWorkspaceRecord,
} from '@/features/tax-years/lib/tax-year-records'
import { db } from '@/shared/db'

import {
  incomeEvent,
  residencyPeriod,
  taxAdjustment,
  taxPayment,
  taxYear,
  taxYearProfile,
} from '@/shared/db/schema'
import { persistTaxYearWorkspace } from './tax-years.persistence'

export async function listTaxYears(userId: string) {
  const records = await db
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

  if (records.length === 0) {
    return []
  }

  const taxYearIds = records.map(record => record.id)

  const [
    profileRows,
    residencyRows,
    incomeRows,
    paymentRows,
    adjustmentRows,
  ] = await Promise.all([
    db
      .select({
        taxYearId: taxYearProfile.taxYearId,
        isReady: sql<number>`case
          when ${taxYearProfile.filingStatus} is not null
            and ${taxYearProfile.federalTaxResidence} is not null
          then 1
          else 0
        end`,
      })
      .from(taxYearProfile)
      .where(inArray(taxYearProfile.taxYearId, taxYearIds)),
    db
      .select({
        taxYearId: residencyPeriod.taxYearId,
        count: sql<number>`count(*)`,
      })
      .from(residencyPeriod)
      .where(inArray(residencyPeriod.taxYearId, taxYearIds))
      .groupBy(residencyPeriod.taxYearId),
    db
      .select({
        taxYearId: incomeEvent.taxYearId,
        count: sql<number>`count(*)`,
      })
      .from(incomeEvent)
      .where(inArray(incomeEvent.taxYearId, taxYearIds))
      .groupBy(incomeEvent.taxYearId),
    db
      .select({
        taxYearId: taxPayment.taxYearId,
        count: sql<number>`count(*)`,
      })
      .from(taxPayment)
      .where(inArray(taxPayment.taxYearId, taxYearIds))
      .groupBy(taxPayment.taxYearId),
    db
      .select({
        taxYearId: taxAdjustment.taxYearId,
        count: sql<number>`count(*)`,
      })
      .from(taxAdjustment)
      .where(inArray(taxAdjustment.taxYearId, taxYearIds))
      .groupBy(taxAdjustment.taxYearId),
  ])

  return applyTaxYearMetrics(records, {
    profileRows: profileRows.map(row => ({
      taxYearId: row.taxYearId,
      isReady: row.isReady > 0,
    })),
    residencyRows: residencyRows.map(row => ({
      taxYearId: row.taxYearId,
      count: Number(row.count),
    })),
    incomeRows: incomeRows.map(row => ({
      taxYearId: row.taxYearId,
      count: Number(row.count),
    })),
    paymentRows: paymentRows.map(row => ({
      taxYearId: row.taxYearId,
      count: Number(row.count),
    })),
    adjustmentRows: adjustmentRows.map(row => ({
      taxYearId: row.taxYearId,
      count: Number(row.count),
    })),
  })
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

  const now = new Date()
  const record = {
    id: crypto.randomUUID(),
    userId,
    year: input.year,
    label: input.label ?? `${input.year} Tax Year`,
    status: 'planning' as const,
    createdAt: now,
    updatedAt: now,
  }

  await persistTaxYearWorkspace({
    db: db as Parameters<typeof persistTaxYearWorkspace>[0]['db'],
    record,
  })

  return createTaxYearWorkspaceRecord(record)
}

export async function assertTaxYearAccess(userId: string, taxYearId: string) {
  const record = await db
    .select({
      id: taxYear.id,
    })
    .from(taxYear)
    .where(and(eq(taxYear.id, taxYearId), eq(taxYear.userId, userId)))
    .limit(1)

  if (record[0] === undefined) {
    throw new Error('Tax year not found.')
  }
}
