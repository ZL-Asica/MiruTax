import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { createTaxAdjustmentSchema } from '../schemas/tax-adjustment'
import { updateTaxAdjustment } from './tax-adjustments.server'

export const updateTaxAdjustmentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    adjustmentId: z.string().min(1),
    adjustment: createTaxAdjustmentSchema,
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return updateTaxAdjustment(data.taxYearId, data.adjustmentId, data.adjustment)
  })
