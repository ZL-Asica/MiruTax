import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { createTaxPaymentSchema } from '../schemas/tax-payment'
import { updateTaxPayment } from './tax-payments.server'

export const updateTaxPaymentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    paymentId: z.string().min(1),
    payment: createTaxPaymentSchema,
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return updateTaxPayment(data.taxYearId, data.paymentId, data.payment)
  })
