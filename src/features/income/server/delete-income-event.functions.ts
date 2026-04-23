import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { deleteIncomeEvent } from './income.server'

export const deleteIncomeEventFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    eventId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    await deleteIncomeEvent(data.taxYearId, data.eventId)

    return {
      eventId: data.eventId,
    }
  })
