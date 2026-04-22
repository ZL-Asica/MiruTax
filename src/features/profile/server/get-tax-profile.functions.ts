import { createServerFn } from '@tanstack/react-start'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

import { getTaxProfile } from './tax-profile.server'

export const getTaxProfileFn = createServerFn({ method: 'GET' })
  .handler(async () => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return getTaxProfile(session.user.id)
  })
