import { createServerFn } from '@tanstack/react-start'

import { requireRequestUserId } from '@/features/auth/server/auth-session.server'

import { createTaxYearSchema } from '../schemas/tax-year'

import { createTaxYear } from './tax-years.server'

export const createTaxYearFn = createServerFn({ method: 'POST' })
  .inputValidator(createTaxYearSchema)
  .handler(async ({ data }) => {
    return createTaxYear(await requireRequestUserId(), data)
  })
