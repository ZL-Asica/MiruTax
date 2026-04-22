import { and, eq } from 'drizzle-orm'

import { listTaxAdjustments } from '@/features/credits/server/tax-adjustments.server'
import { listIncomeEvents } from '@/features/income/server/income.server'
import { getTaxProfile } from '@/features/profile/server/tax-profile.server'
import { buildProjectionSummary } from '@/features/projections/lib/build-projection-summary'
import { getTimelineWarnings } from '@/features/residency/lib/timeline'
import { listResidencyPeriods } from '@/features/residency/server/residency.server'
import { listTaxPayments } from '@/features/tax-payments/server/tax-payments.server'
import { db } from '@/shared/db'
import { taxYear } from '@/shared/db/schema'

export async function getTaxYearWorkspace(userId: string, taxYearId: string) {
  const taxYearRecord = await db
    .select({
      id: taxYear.id,
      year: taxYear.year,
      label: taxYear.label,
      status: taxYear.status,
      createdAt: taxYear.createdAt,
      updatedAt: taxYear.updatedAt,
    })
    .from(taxYear)
    .where(and(eq(taxYear.id, taxYearId), eq(taxYear.userId, userId)))
    .limit(1)

  if (taxYearRecord[0] === undefined) {
    throw new Error('Tax year not found.')
  }

  const [
    profile,
    residencyPeriods,
    incomeEvents,
    taxPayments,
    taxAdjustments,
  ] = await Promise.all([
    getTaxProfile(taxYearId),
    listResidencyPeriods(taxYearId),
    listIncomeEvents(taxYearId),
    listTaxPayments(taxYearId),
    listTaxAdjustments(taxYearId),
  ])

  return {
    taxYear: {
      ...taxYearRecord[0],
      profileReady: Boolean(
        profile?.filingStatus
        && profile?.federalTaxResidence,
      ),
      residencyCount: residencyPeriods.length,
      incomeCount: incomeEvents.length,
      paymentCount: taxPayments.length,
      adjustmentCount: taxAdjustments.length,
    },
    profile,
    residencyPeriods,
    incomeEvents,
    taxPayments,
    taxAdjustments,
    timelineWarnings: getTimelineWarnings(residencyPeriods),
    projection: buildProjectionSummary({
      taxYearNumber: taxYearRecord[0].year,
      profile,
      residencyPeriods,
      incomeEvents,
      taxPayments,
      taxAdjustments,
    }),
  }
}
