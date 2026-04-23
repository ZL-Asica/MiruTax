import { createServerFn } from '@tanstack/react-start'

import { requireRequestUserId } from '@/features/auth/server/auth-session.server'

import { listTaxYears } from './tax-years.server'

export const listTaxYearsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    return listTaxYears(await requireRequestUserId())
  },
)
