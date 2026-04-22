import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { createIncomeEventInputSchema } from '../schemas/income-event'
import { updateIncomeEvent } from './income.server'

export const updateIncomeEventFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    eventId: z.string().min(1),
    event: createIncomeEventInputSchema,
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return updateIncomeEvent(data.taxYearId, data.eventId, data.event)
  })
