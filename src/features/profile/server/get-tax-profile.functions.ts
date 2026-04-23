import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { getTaxProfile } from './tax-profile.server'

export const getTaxProfileFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return getTaxProfile(data.taxYearId)
  })
