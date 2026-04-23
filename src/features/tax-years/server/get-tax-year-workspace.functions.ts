import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireTaxYearAccess } from './tax-year-access.server'

import { getTaxYearWorkspace } from './workspace.server'

export const getTaxYearWorkspaceFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({
    taxYearId: z.string().min(1),
  }))
  .handler(async ({ data }) => {
    return getTaxYearWorkspace(await requireTaxYearAccess(data.taxYearId), data.taxYearId)
  })
