import { createServerFn } from '@tanstack/react-start'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

import { taxProfileSchema } from '../schemas/tax-profile'
import { saveTaxProfile } from './tax-profile.server'

export const saveTaxProfileFn = createServerFn({ method: 'POST' })
  .inputValidator(taxProfileSchema)
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return saveTaxProfile(session.user.id, data)
  })
