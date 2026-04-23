import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createResidencyPeriodSchema } from '../schemas/residency-period'
import { createResidencyPeriod } from './residency.server'

export const createResidencyPeriodFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    period: createResidencyPeriodSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return createResidencyPeriod(data.taxYearId, data.period)
  })
