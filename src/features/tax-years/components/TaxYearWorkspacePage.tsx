import type { TaxYearRecord } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import type { WorkspaceSectionId } from '@/features/tax-years/lib/workspace-dashboard'
import { Link } from '@tanstack/react-router'

import { ArrowLeft, ChevronRight } from 'lucide-react'

import { startTransition, useState } from 'react'
import { buildProjectionSummary } from '@/features/projections/lib/build-projection-summary'
import { getResidencyStateDefaults } from '@/features/residency/lib/state-context'
import { getTimelineWarnings } from '@/features/residency/lib/timeline'
import { TaxWorkspaceShell } from '@/features/tax-years/components/TaxWorkspaceShell'
import { TaxYearWorkspaceContent } from '@/features/tax-years/components/TaxYearWorkspaceContent'
import {
  buildWorkspaceDashboard,
  getWorkspaceSection,
} from '@/features/tax-years/lib/workspace-dashboard'
import { authClient } from '@/shared/lib/auth-client'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'

interface TaxYearWorkspacePageProps {
  activeSection?: WorkspaceSectionId
  taxYear: TaxYearRecord
  initialProfile: TaxProfileRecord | null | undefined
  initialResidencyPeriods: ResidencyPeriodRecord[]
  initialIncomeEvents: IncomeEventRecord[]
  initialTaxPayments: TaxPaymentRecord[]
  initialTaxAdjustments: TaxAdjustmentRecord[]
  onSectionChange: (section: WorkspaceSectionId) => void
  userEmail: string
  userName: string
}

export function TaxYearWorkspacePage({
  activeSection,
  taxYear,
  initialProfile,
  initialResidencyPeriods,
  initialIncomeEvents,
  initialTaxPayments,
  initialTaxAdjustments,
  onSectionChange,
  userEmail,
  userName,
}: TaxYearWorkspacePageProps) {
  const [profile, setProfile] = useState(initialProfile)
  const [residencyPeriods, setResidencyPeriods] = useState(initialResidencyPeriods)
  const [incomeEvents, setIncomeEvents] = useState(initialIncomeEvents)
  const [taxPayments, setTaxPayments] = useState(initialTaxPayments)
  const [taxAdjustments, setTaxAdjustments] = useState(initialTaxAdjustments)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const normalizedSection = getWorkspaceSection(activeSection)
  const identity = userName.trim().length > 0 ? userName : userEmail
  const deductionAdjustments = taxAdjustments.filter(entry =>
    entry.kind === 'deduction' || entry.kind === 'adjustment',
  )
  const creditAdjustments = taxAdjustments.filter(entry =>
    entry.kind === 'credit' || entry.kind === 'manual-override',
  )
  const federalPaymentCount = taxPayments.filter(
    payment => payment.jurisdiction === 'federal',
  ).length
  const statePaymentCount = taxPayments.filter(
    payment => payment.jurisdiction === 'state',
  ).length
  const projection = buildProjectionSummary({
    taxYearNumber: taxYear.year,
    profile,
    residencyPeriods,
    incomeEvents,
    taxPayments,
    taxAdjustments,
  })
  const stateDefaults = getResidencyStateDefaults(residencyPeriods)
  const timelineWarnings = getTimelineWarnings(residencyPeriods)
  const dashboard = buildWorkspaceDashboard({
    filingStatus: taxYear.status,
    profile,
    stateDefaults,
    incomeCount: incomeEvents.length,
    deductionCount: deductionAdjustments.length,
    creditCount: creditAdjustments.length,
    federalPaymentCount,
    statePaymentCount,
    residencyCount: residencyPeriods.length,
    timelineWarningCount: timelineWarnings.length,
    unsupportedItemCount: projection.unsupportedItems.length,
    projectedRefundOrDueCents: projection.projectedRefundOrDueCents,
  })
  const activeSectionMeta = dashboard.sections.find(
    section => section.id === normalizedSection,
  ) ?? dashboard.sections[0]

  async function handleSignOut() {
    setIsSigningOut(true)
    await authClient.signOut()
    window.location.assign('/login')
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#eef4ff_0%,_#f8fafc_30%,_#f6f3ea_100%)] px-4 py-6 text-foreground dark:bg-[linear-gradient(180deg,_#0f172a_0%,_#111827_36%,_#0f172a_100%)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Link className="inline-flex items-center gap-2 font-medium hover:text-slate-900 dark:hover:text-slate-100" to="/dashboard">
            <ArrowLeft className="size-4" />
            All tax years
          </Link>
          <ChevronRight className="size-4" />
          <span className="break-words">
            {taxYear.label ?? `${taxYear.year} Tax Return`}
          </span>
          <span>·</span>
          <span className="break-words">{identity}</span>
        </div>

        <TaxWorkspaceShell
          activeSection={normalizedSection}
          amountValue={formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
          isSigningOut={isSigningOut}
          onSectionChange={onSectionChange}
          onSignOut={() => void handleSignOut()}
          sectionDescription={activeSectionMeta.description}
          sectionTitle={activeSectionMeta.label}
          sections={dashboard.sections}
          summary={{
            amountLabel: dashboard.summary.balanceSummary.label,
            amountTone: dashboard.summary.balanceSummary.tone,
            filingStateLabel: dashboard.summary.filingStateLabel,
            identitySummary: dashboard.summary.identitySummary,
            progressLabel: dashboard.summary.progressLabel,
          }}
          taxYearLabel={taxYear.label ?? `${taxYear.year} Tax Return`}
          taxYearSubtitle={`${taxYear.year} workspace for ${identity}`}
        >
          <TaxYearWorkspaceContent
            dashboard={dashboard}
            incomeEvents={incomeEvents}
            normalizedSection={normalizedSection}
            onAdjustmentCreated={record => startTransition(() => setTaxAdjustments(current => [record, ...current]))}
            onAdjustmentDeleted={recordId => startTransition(() => setTaxAdjustments(current => current.filter(record => record.id !== recordId)))}
            onAdjustmentUpdated={record => startTransition(() => setTaxAdjustments(current =>
              current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
            ))}
            onIncomeCreated={record => startTransition(() => setIncomeEvents(current => [record, ...current]))}
            onIncomeDeleted={recordId => startTransition(() => setIncomeEvents(current => current.filter(record => record.id !== recordId)))}
            onIncomeUpdated={record => startTransition(() => setIncomeEvents(current =>
              current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
            ))}
            onPaymentCreated={record => startTransition(() => setTaxPayments(current => [record, ...current]))}
            onPaymentDeleted={recordId => startTransition(() => setTaxPayments(current => current.filter(record => record.id !== recordId)))}
            onPaymentUpdated={record => startTransition(() => setTaxPayments(current =>
              current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
            ))}
            onProfileSaved={savedProfile => startTransition(() => setProfile(savedProfile))}
            onResidencyCreated={record => startTransition(() => setResidencyPeriods(current => [...current, record]))}
            onResidencyDeleted={recordId => startTransition(() => setResidencyPeriods(current => current.filter(record => record.id !== recordId)))}
            onResidencyUpdated={record => startTransition(() => setResidencyPeriods(current =>
              current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
            ))}
            onSectionChange={onSectionChange}
            profile={profile}
            projection={projection}
            residencyPeriods={residencyPeriods}
            taxAdjustments={taxAdjustments}
            taxPayments={taxPayments}
            taxYear={taxYear}
            timelineWarnings={timelineWarnings}
          />
        </TaxWorkspaceShell>
      </div>
    </main>
  )
}
