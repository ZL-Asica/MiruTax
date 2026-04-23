import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createIncomeEventInputSchema } from '../schemas/income-event'
import { updateIncomeEvent } from './income.server'

export const updateIncomeEventFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    eventId: z.string().min(1),
    event: createIncomeEventInputSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return updateIncomeEvent(data.taxYearId, data.eventId, data.event)
  })
