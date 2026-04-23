import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/features/tax-years/components/DashboardPage'
import { DashboardPageSkeleton } from '@/features/tax-years/components/DashboardPageSkeleton'
import { listTaxYearsFn } from '@/features/tax-years/server/list-tax-years.functions'
import { Route as AuthedRoute } from '@/routes/_authed'

export const Route = createFileRoute('/_authed/dashboard')({
  loader: async () => {
    return {
      taxYears: await listTaxYearsFn(),
    }
  },
  pendingComponent: DashboardPageSkeleton,
  pendingMs: 120,
  component: DashboardRoute,
})

function DashboardRoute() {
  const { taxYears } = Route.useLoaderData()
  const { session } = AuthedRoute.useLoaderData()

  return (
    <DashboardPage
      taxYears={taxYears}
      userEmail={session.user.email}
      userName={session.user.name}
    />
  )
}
