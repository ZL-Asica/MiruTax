import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createIncomeEventInputSchema } from '../schemas/income-event'
import { createIncomeEvent } from './income.server'

export const createIncomeEventFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    event: createIncomeEventInputSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return createIncomeEvent(data.taxYearId, data.event)
  })
