import { createServerFn } from '@tanstack/react-start'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

import { listTaxYears } from './tax-years.server'

export const listTaxYearsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return listTaxYears(session.user.id)
  },
)
