import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { deleteResidencyPeriod } from './residency.server'

export const deleteResidencyPeriodFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    periodId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    await deleteResidencyPeriod(data.taxYearId, data.periodId)

    return {
      periodId: data.periodId,
    }
  })
