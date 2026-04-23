import { getRequest } from '@tanstack/react-start/server'

import { auth } from '@/shared/lib/auth'

/**
 * Reads the Better Auth session for the active request without introducing an
 * extra server-function hop.
 */
export async function getRequestSession() {
  const request = getRequest()

  return auth.api.getSession({
    headers: request.headers,
  })
}

/**
 * Enforces that the active request is authenticated before continuing with a
 * mutation or loader.
 */
export async function requireRequestSession() {
  const session = await getRequestSession()

  if (session == null) {
    throw new Error('Unauthorized')
  }

  return session
}

/**
 * Returns the authenticated user id for the current request.
 */
export async function requireRequestUserId() {
  return (await requireRequestSession()).user.id
}
