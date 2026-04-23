import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { deleteTaxAdjustment } from './tax-adjustments.server'

export const deleteTaxAdjustmentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    adjustmentId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    await deleteTaxAdjustment(data.taxYearId, data.adjustmentId)

    return {
      adjustmentId: data.adjustmentId,
    }
  })
