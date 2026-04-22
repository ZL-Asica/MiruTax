import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { assertTaxYearAccess } from '@/features/tax-years/server/tax-years.server'

import { getTaxProfile } from './tax-profile.server'

export const getTaxProfileFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    await assertTaxYearAccess(session.user.id, data.taxYearId)

    return getTaxProfile(data.taxYearId)
  })
