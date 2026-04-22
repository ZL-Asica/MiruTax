import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { createResidencyPeriodSchema } from '../schemas/residency-period'
import { updateResidencyPeriod } from './residency.server'

export const updateResidencyPeriodFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    periodId: z.string().min(1),
    period: createResidencyPeriodSchema,
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return updateResidencyPeriod(data.taxYearId, data.periodId, data.period)
  })
