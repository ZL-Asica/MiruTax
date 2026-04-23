import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { TaxYearWorkspacePage } from '@/features/tax-years/components/TaxYearWorkspacePage'
import { TaxYearWorkspacePageSkeleton } from '@/features/tax-years/components/TaxYearWorkspacePageSkeleton'
import { workspaceSectionIds } from '@/features/tax-years/lib/workspace-dashboard'
import { getTaxYearWorkspaceFn } from '@/features/tax-years/server/get-tax-year-workspace.functions'
import { Route as AuthedRoute } from '@/routes/_authed'

export const Route = createFileRoute('/_authed/tax-years/$taxYearId')({
  validateSearch: z.object({
    section: z.enum(workspaceSectionIds).optional(),
  }),
  loader: async ({ params }) => {
    return {
      workspace: await getTaxYearWorkspaceFn({
        data: {
          taxYearId: params.taxYearId,
        },
      }),
    }
  },
  pendingComponent: TaxYearWorkspacePageSkeleton,
  pendingMs: 120,
  component: TaxYearWorkspaceRoute,
})

function TaxYearWorkspaceRoute() {
  const { workspace } = Route.useLoaderData()
  const { session } = AuthedRoute.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <TaxYearWorkspacePage
      activeSection={search.section}
      initialIncomeEvents={workspace.incomeEvents}
      initialProfile={workspace.profile}
      initialResidencyPeriods={workspace.residencyPeriods}
      initialTaxAdjustments={workspace.taxAdjustments}
      initialTaxPayments={workspace.taxPayments}
      taxYear={workspace.taxYear}
      onSectionChange={(section) => {
        void navigate({
          search: current => ({
            ...current,
            section,
          }),
        })
      }}
      userEmail={session.user.email}
      userName={session.user.name}
    />
  )
}
