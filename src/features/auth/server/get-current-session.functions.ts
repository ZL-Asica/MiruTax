import { createServerFn } from '@tanstack/react-start'

import { getRequestSession } from './auth-session.server'

export const getCurrentSession = createServerFn({ method: 'GET' }).handler(
  async () => getRequestSession(),
)
