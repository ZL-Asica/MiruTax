import { createServerFn } from '@tanstack/react-start'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

import { createTaxYearSchema } from '../schemas/tax-year'

import { createTaxYear } from './tax-years.server'

export const createTaxYearFn = createServerFn({ method: 'POST' })
  .inputValidator(createTaxYearSchema)
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return createTaxYear(session.user.id, data)
  })
