import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { createTaxPaymentSchema } from '../schemas/tax-payment'
import { updateTaxPayment } from './tax-payments.server'

export const updateTaxPaymentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    paymentId: z.string().min(1),
    payment: createTaxPaymentSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return updateTaxPayment(data.taxYearId, data.paymentId, data.payment)
  })
