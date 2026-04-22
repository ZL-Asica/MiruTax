import { createFileRoute } from '@tanstack/react-router'

import { getCurrentSession } from '@/features/auth/server/get-current-session.functions'
import { TaxYearWorkspacePage } from '@/features/tax-years/components/TaxYearWorkspacePage'
import { TaxYearWorkspacePageSkeleton } from '@/features/tax-years/components/TaxYearWorkspacePageSkeleton'
import { getTaxYearWorkspaceFn } from '@/features/tax-years/server/get-tax-year-workspace.functions'

export const Route = createFileRoute('/_authed/tax-years/$taxYearId')({
  loader: async ({ params }) => {
    const [session, workspace] = await Promise.all([
      getCurrentSession(),
      getTaxYearWorkspaceFn({
        data: {
          taxYearId: params.taxYearId,
        },
      }),
    ])

    if (!session) {
      throw new Error('Session required.')
    }

    return {
      session,
      workspace,
    }
  },
  pendingComponent: TaxYearWorkspacePageSkeleton,
  pendingMs: 120,
  component: TaxYearWorkspaceRoute,
})

function TaxYearWorkspaceRoute() {
  const { session, workspace } = Route.useLoaderData()

  return (
    <TaxYearWorkspacePage
      initialIncomeEvents={workspace.incomeEvents}
      initialProfile={workspace.profile}
      initialResidencyPeriods={workspace.residencyPeriods}
      initialTaxAdjustments={workspace.taxAdjustments}
      initialTaxPayments={workspace.taxPayments}
      taxYear={workspace.taxYear}
      userEmail={session.user.email}
      userName={session.user.name}
    />
  )
}
