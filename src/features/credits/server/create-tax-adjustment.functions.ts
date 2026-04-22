import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { createTaxAdjustmentSchema } from '../schemas/tax-adjustment'
import { createTaxAdjustment } from './tax-adjustments.server'

export const createTaxAdjustmentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    adjustment: createTaxAdjustmentSchema,
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return createTaxAdjustment(data.taxYearId, data.adjustment)
  })
