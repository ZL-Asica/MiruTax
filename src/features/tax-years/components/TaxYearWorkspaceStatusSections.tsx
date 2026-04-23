import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { ProjectionSummary } from '@/features/projections/types'
import type { WorkspaceDashboardModel, WorkspaceSectionId } from '@/features/tax-years/lib/workspace-dashboard'

import { ChevronRight, CircleDot, FileSpreadsheet, FolderOutput } from 'lucide-react'

import { ProjectionSummaryCard } from '@/features/projections/components/ProjectionSummaryCard'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

export function SectionHeader({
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

interface TaxYearWorkspaceOverviewSectionProps {
  dashboard: WorkspaceDashboardModel
  incomeEvents: IncomeEventRecord[]
  onSectionChange: (section: WorkspaceSectionId) => void
  projection: ProjectionSummary
  taxAdjustments: TaxAdjustmentRecord[]
}

export function TaxYearWorkspaceOverviewSection({
  dashboard,
  incomeEvents,
  onSectionChange,
  projection,
  taxAdjustments,
}: TaxYearWorkspaceOverviewSectionProps) {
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

interface TaxYearWorkspaceReviewSectionProps {
  dashboard: WorkspaceDashboardModel
  projection: ProjectionSummary
  timelineWarnings: string[]
}

export function TaxYearWorkspaceReviewSection({
  dashboard,
  projection,
  timelineWarnings,
}: TaxYearWorkspaceReviewSectionProps) {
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

export function TaxYearWorkspaceFilingSection() {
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
