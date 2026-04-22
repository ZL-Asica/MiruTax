import type { TaxYearRecord } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import type { WorkspaceSectionId } from '@/features/tax-years/lib/workspace-dashboard'
import { Link } from '@tanstack/react-router'

import { ArrowLeft, ChevronRight, CircleDot, FileSpreadsheet, FolderOutput } from 'lucide-react'

import { startTransition, useState } from 'react'
import { TaxAdjustmentsCard } from '@/features/credits/components/TaxAdjustmentsCard'
import { IncomeLedgerCard } from '@/features/income/components/IncomeLedgerCard'
import { TaxProfileCard } from '@/features/profile/components/TaxProfileCard'
import { ProjectionSummaryCard } from '@/features/projections/components/ProjectionSummaryCard'
import { buildProjectionSummary } from '@/features/projections/lib/build-projection-summary'
import { ResidencyTimelineCard } from '@/features/residency/components/ResidencyTimelineCard'
import { getResidencyStateDefaults } from '@/features/residency/lib/state-context'
import { getTimelineWarnings } from '@/features/residency/lib/timeline'
import { TaxPaymentsCard } from '@/features/tax-payments/components/TaxPaymentsCard'
import { TaxWorkspaceShell } from '@/features/tax-years/components/TaxWorkspaceShell'
import {
  buildWorkspaceDashboard,
  getWorkspaceSection,

} from '@/features/tax-years/lib/workspace-dashboard'
import { authClient } from '@/shared/lib/auth-client'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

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

function SectionHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
        {title}
      </h2>
      <p className="max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">
        {description}
      </p>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  supporting,
}: {
  label: string
  value: string
  supporting: string
}) {
  return (
    <div className="grid gap-2 border-b border-slate-200 px-4 py-3 last:border-b-0 md:grid-cols-[13rem_minmax(0,1fr)] dark:border-slate-800">
      <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </div>
      <div className="min-w-0">
        <div className="break-words text-sm font-semibold text-slate-950 dark:text-slate-50">
          {value}
        </div>
        <div className="break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
          {supporting}
        </div>
      </div>
    </div>
  )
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

  function renderOverviewSection() {
    return (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_20rem]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <SectionHeader
              description="Start here to understand the current estimate, what is already captured, and what still needs attention."
              title="Overview"
            />
          </div>
          <div>
            <SummaryRow
              label="Estimated result"
              supporting={`Federal ${formatCurrencyFromCents(projection.federalSummary.refundOrDueCents)} • State ${formatCurrencyFromCents(
                projection.stateSummaries.reduce(
                  (total, summary) => total + summary.refundOrDueCents,
                  0,
                ),
              )}`}
              value={formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
            />
            <SummaryRow
              label="Gross income"
              supporting={`${incomeEvents.length} recorded income entries`}
              value={formatCurrencyFromCents(projection.grossIncomeCents)}
            />
            <SummaryRow
              label="Tax payments tracked"
              supporting={`Federal ${formatCurrencyFromCents(projection.federalPaymentsCents)} • State ${formatCurrencyFromCents(projection.statePaymentsCents)}`}
              value={formatCurrencyFromCents(
                projection.federalPaymentsCents + projection.statePaymentsCents,
              )}
            />
            <SummaryRow
              label="Credits and adjustments"
              supporting={`${taxAdjustments.length} total entries changing liability or taxable income`}
              value={formatCurrencyFromCents(
                projection.deductionsAndAdjustmentsCents + projection.creditsCents,
              )}
            />
            <SummaryRow
              label="Filing state"
              supporting={dashboard.summary.progressLabel}
              value={dashboard.summary.filingStateLabel}
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Next steps
              </p>
            </div>
            <div className="space-y-3 px-4 py-4">
              {dashboard.nextActionItems.length > 0
                ? dashboard.nextActionItems.map((item) => {
                    const section = dashboard.sections.find(entry => entry.label === item)

                    if (!section) {
                      return null
                    }

                    return (
                      <button
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-left transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                        key={section.id}
                        onClick={() => onSectionChange(section.id)}
                        type="button"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                            {section.label}
                          </span>
                          <span className="block text-xs leading-5 text-slate-500 dark:text-slate-400">
                            {section.countLabel}
                          </span>
                        </span>
                        <ChevronRight className="size-4 text-slate-400 dark:text-slate-500" />
                      </button>
                    )
                  })
                : (
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      All main workflow sections have data. Move into Review to validate warnings and assumptions.
                    </p>
                  )}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Workflow status
              </p>
            </div>
            <div className="space-y-2 px-4 py-4">
              {dashboard.sections
                .filter(section => section.id !== 'overview')
                .map(section => (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800" key={section.id}>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {section.label}
                      </div>
                      <div className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {section.countLabel}
                      </div>
                    </div>
                    <CircleDot className="size-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  function renderReviewSection() {
    return (
      <div className="space-y-5">
        <SectionHeader
          description="Review warnings, unsupported cases, and the assumption trail before you rely on the estimate."
          title="Review"
        />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_20rem]">
          <ProjectionSummaryCard
            projection={projection}
            timelineWarnings={timelineWarnings}
          />

          <div className="space-y-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
              <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Review checklist
                </p>
              </div>
              <div className="space-y-3 px-4 py-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <div>
                  Timeline warnings:
                  {timelineWarnings.length}
                </div>
                <div>
                  Unsupported items:
                  {projection.unsupportedItems.length}
                </div>
                <div>
                  Assumptions listed:
                  {projection.assumptions.length}
                </div>
                <div>
                  Filing state:
                  {dashboard.summary.filingStateLabel}
                </div>
              </div>
            </div>

            <Alert className="border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
              <FileSpreadsheet />
              <AlertTitle>Current-version review focus</AlertTitle>
              <AlertDescription>
                Review is where this version is strongest: it can show assumptions and warnings clearly, but it does not yet provide full filing automation.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    )
  }

  function renderFilingSection() {
    return (
      <div className="space-y-5">
        <SectionHeader
          description="This version is organized like tax software, but filing and export remain limited. Use this section to understand current readiness."
          title="Filing & export"
        />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                What is ready now
              </p>
            </div>
            <div className="space-y-3 px-5 py-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <p>Use the workspace to collect year-specific tax inputs and maintain a traceable estimate.</p>
              <p>Review warnings and unsupported items before relying on the projected refund or amount owed.</p>
              <p>Formal filing/export workflows are not fully implemented in the current version.</p>
            </div>
          </div>

          <div className="space-y-4">
            <Alert className="border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
              <FolderOutput />
              <AlertTitle>Export status</AlertTitle>
              <AlertDescription>
                Export and filing actions are intentionally disabled until the review state and data model expand further.
              </AlertDescription>
            </Alert>

            <Button className="w-full" disabled type="button" variant="outline">
              Filing export not available yet
            </Button>
          </div>
        </div>
      </div>
    )
  }

  function renderSectionContent() {
    switch (normalizedSection) {
      case 'overview':
        return renderOverviewSection()
      case 'personal-info':
        return (
          <div className="space-y-5">
            <SectionHeader
              description="Store filing status, federal tax identity, visa context, and the residency timeline that drives state defaults for this filing year."
              title="Personal information"
            />
            <TaxProfileCard
              onSaved={savedProfile => startTransition(() => setProfile(savedProfile))}
              profile={profile}
              taxYearId={taxYear.id}
            />
            <ResidencyTimelineCard
              onCreated={record => startTransition(() => setResidencyPeriods(current => [...current, record]))}
              onUpdated={record => startTransition(() => setResidencyPeriods(current =>
                current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
              ))}
              onDeleted={recordId => startTransition(() => setResidencyPeriods(current => current.filter(record => record.id !== recordId)))}
              periods={residencyPeriods}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
          </div>
        )
      case 'income':
        return (
          <div className="space-y-5">
            <SectionHeader
              description="Add and maintain dated income rows so the estimate and review trail remain audit-friendly."
              title="Income"
            />
            <IncomeLedgerCard
              incomeEvents={incomeEvents}
              onCreated={record => startTransition(() => setIncomeEvents(current => [record, ...current]))}
              onUpdated={record => startTransition(() => setIncomeEvents(current =>
                current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
              ))}
              onDeleted={recordId => startTransition(() => setIncomeEvents(current => current.filter(record => record.id !== recordId)))}
              profile={profile}
              residencyPeriods={residencyPeriods}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
          </div>
        )
      case 'adjustments':
        return (
          <div className="space-y-5">
            <SectionHeader
              description="Track deductions and non-credit adjustments that reduce taxable income or otherwise change the estimate."
              title="Deductions & adjustments"
            />
            <TaxAdjustmentsCard
              allowedKinds={['deduction', 'adjustment']}
              defaultKind="deduction"
              description="Keep deduction and adjustment rows here so the taxable-income side of the estimate stays organized."
              emptyDescription="Add deduction or adjustment entries such as HSA deductions or manual taxable-income corrections."
              emptyTitle="No deduction or adjustment entries yet"
              onCreated={record => startTransition(() => setTaxAdjustments(current => [record, ...current]))}
              onUpdated={record => startTransition(() => setTaxAdjustments(current =>
                current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
              ))}
              onDeleted={recordId => startTransition(() => setTaxAdjustments(current => current.filter(record => record.id !== recordId)))}
              submitLabel="Add deduction"
              taxAdjustments={taxAdjustments}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
              title="Deductions & adjustments"
            />
          </div>
        )
      case 'credits':
        return (
          <div className="space-y-5">
            <SectionHeader
              description="Track credits and manual overrides that change liability dollar-for-dollar."
              title="Credits"
            />
            <TaxAdjustmentsCard
              allowedKinds={['credit', 'manual-override']}
              defaultKind="credit"
              description="Use this section for credit rows and manual overrides that directly change the estimated liability."
              emptyDescription="Add credits or manual overrides when the base estimate needs a direct liability reduction."
              emptyTitle="No credit entries yet"
              onCreated={record => startTransition(() => setTaxAdjustments(current => [record, ...current]))}
              onUpdated={record => startTransition(() => setTaxAdjustments(current =>
                current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
              ))}
              onDeleted={recordId => startTransition(() => setTaxAdjustments(current => current.filter(record => record.id !== recordId)))}
              submitLabel="Add credit"
              taxAdjustments={taxAdjustments}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
              title="Credits"
            />
          </div>
        )
      case 'state':
        return (
          <div className="space-y-5">
            <SectionHeader
              description="Track federal and state withholding, estimated payments, and vouchers separately from identity and residency setup."
              title="Tax payments"
            />
            <TaxPaymentsCard
              onCreated={record => startTransition(() => setTaxPayments(current => [record, ...current]))}
              onUpdated={record => startTransition(() => setTaxPayments(current =>
                current.map(currentRecord => currentRecord.id === record.id ? record : currentRecord),
              ))}
              onDeleted={recordId => startTransition(() => setTaxPayments(current => current.filter(record => record.id !== recordId)))}
              taxPayments={taxPayments}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
          </div>
        )
      case 'review':
        return renderReviewSection()
      case 'filing':
        return renderFilingSection()
      default:
        return renderOverviewSection()
    }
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
          {renderSectionContent()}
        </TaxWorkspaceShell>
      </div>
    </main>
  )
}
