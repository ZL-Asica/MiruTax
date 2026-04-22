import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { AuthPage } from '@/features/auth/components/AuthPage'
import { AuthPageSkeleton } from '@/features/auth/components/AuthPageSkeleton'
import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'

const loginSearchSchema = z.object({
  redirect: z.string().default('/dashboard'),
})

export const Route = createFileRoute('/login')({
  validateSearch: loginSearchSchema,
  beforeLoad: async () => {
    const session = await getCurrentSession()

    if (session) {
      throw redirect({ to: '/dashboard' })
    }
  },
  pendingComponent: AuthPageSkeleton,
  pendingMs: 120,
  component: LoginRoute,
})

function LoginRoute() {
  const search = Route.useSearch()

  return <AuthPage redirectTo={search.redirect} />
}
