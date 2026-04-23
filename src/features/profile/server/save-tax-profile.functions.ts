import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from '@/features/tax-years/server/tax-year-access.server'

import { taxProfileSchema } from '../schemas/tax-profile'
import { saveTaxProfile } from './tax-profile.server'

export const saveTaxProfileFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
    profile: taxProfileSchema,
  }))
  .handler(async ({ data }) => {
    await requireTaxYearAccess(data.taxYearId)
    return saveTaxProfile(data.taxYearId, data.profile)
  })
