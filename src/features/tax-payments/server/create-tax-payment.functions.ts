import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createTaxPaymentSchema } from '../schemas/tax-payment'
import { createTaxPayment } from './tax-payments.server'

export const createTaxPaymentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    payment: createTaxPaymentSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return createTaxPayment(data.taxYearId, data.payment)
  })
