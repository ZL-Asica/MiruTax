import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { deleteTaxPayment } from './tax-payments.server'

export const deleteTaxPaymentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    paymentId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    await deleteTaxPayment(data.taxYearId, data.paymentId)

    return {
      paymentId: data.paymentId,
    }
  })
