import { requireRequestUserId } from '@/features/auth/server/auth-session.server'

import { assertTaxYearAccess } from './tax-years.server'

/**
 * Ensures the current user is authenticated and owns the requested tax year.
 */
export async function requireTaxYearAccess(taxYearId: string) {
  const userId = await requireRequestUserId()

  await assertTaxYearAccess(userId, taxYearId)

  return userId
}
