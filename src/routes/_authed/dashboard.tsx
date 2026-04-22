import { createFileRoute } from '@tanstack/react-router'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { DashboardPage } from '@/features/tax-years/components/DashboardPage'
import { DashboardPageSkeleton } from '@/features/tax-years/components/DashboardPageSkeleton'
import { listTaxYearsFn } from '@/features/tax-years/server/list-tax-years.functions'

export const Route = createFileRoute('/_authed/dashboard')({
  loader: async () => {
    const [session, taxYears] = await Promise.all([
      getCurrentSession(),
      listTaxYearsFn(),
    ])

    if (!session) {
      throw new Error('Session required.')
    }

    return {
      session,
      taxYears,
    }
  },
  pendingComponent: DashboardPageSkeleton,
  pendingMs: 120,
  component: DashboardRoute,
})

function DashboardRoute() {
  const { session, taxYears } = Route.useLoaderData()

  return (
    <DashboardPage
      taxYears={taxYears}
      userEmail={session.user.email}
      userName={session.user.name}
    />
  )
}
