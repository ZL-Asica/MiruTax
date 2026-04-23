import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createTaxAdjustmentSchema } from '../schemas/tax-adjustment'
import { createTaxAdjustment } from './tax-adjustments.server'

export const createTaxAdjustmentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    adjustment: createTaxAdjustmentSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return createTaxAdjustment(data.taxYearId, data.adjustment)
  })
