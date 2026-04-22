import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

import { getTaxYearWorkspace } from './workspace.server'

export const getTaxYearWorkspaceFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return getTaxYearWorkspace(session.user.id, data.taxYearId)
  })
