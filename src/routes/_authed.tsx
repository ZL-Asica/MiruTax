import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

export const Route = createFileRoute('/_authed')({
  beforeLoad: async ({ location }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.pathname,
        },
      })
    }
  },
  loader: async ({ location }) => {
    const session = await getCurrentSession()

    if (!session) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.pathname,
        },
      })
    }

    return {
      session,
    }
  },
  component: Outlet,
})
