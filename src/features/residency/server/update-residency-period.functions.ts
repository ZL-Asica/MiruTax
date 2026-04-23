import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createResidencyPeriodSchema } from '../schemas/residency-period'
import { updateResidencyPeriod } from './residency.server'

export const updateResidencyPeriodFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    periodId: z.string().min(1),
    period: createResidencyPeriodSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return updateResidencyPeriod(data.taxYearId, data.periodId, data.period)
  })
