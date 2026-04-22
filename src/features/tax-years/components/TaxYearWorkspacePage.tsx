import type { TaxYearRecord } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Clock3,
  Landmark,
  LogOut,
  ScrollText,
  Sparkles,
} from 'lucide-react'

import { startTransition, useState } from 'react'

import { TaxAdjustmentsCard } from '@/features/credits/components/TaxAdjustmentsCard'
import { IncomeLedgerCard } from '@/features/income/components/IncomeLedgerCard'
import { TaxProfileCard } from '@/features/profile/components/TaxProfileCard'
import { ProjectionSummaryCard } from '@/features/projections/components/ProjectionSummaryCard'
import { buildProjectionSummary } from '@/features/projections/lib/build-projection-summary'
import { ResidencyTimelineCard } from '@/features/residency/components/ResidencyTimelineCard'
import { getTimelineWarnings } from '@/features/residency/lib/timeline'
import { buildWorkspaceDashboard } from '@/features/tax-years/lib/workspace-dashboard'
import { TaxPaymentsCard } from '@/features/tax-payments/components/TaxPaymentsCard'
import { authClient } from '@/shared/lib/auth-client'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'

interface TaxYearWorkspacePageProps {
  taxYear: TaxYearRecord
  initialProfile: TaxProfileRecord | null | undefined
  initialResidencyPeriods: ResidencyPeriodRecord[]
  initialIncomeEvents: IncomeEventRecord[]
  initialTaxPayments: TaxPaymentRecord[]
  initialTaxAdjustments: TaxAdjustmentRecord[]
  userEmail: string
  userName: string
}

function SummaryMetric({
  label,
  value,
  supporting,
}: {
  label: string
  value: string
  supporting: string
}) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/90 p-4">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{supporting}</p>
    </div>
  )
}

function SectionStatusBadge({
  status,
}: {
  status: ReturnType<typeof buildWorkspaceDashboard>['sections'][number]['status']
}) {
  const labelByStatus = {
    'complete': 'Ready',
    'in-progress': 'In progress',
    'needs-attention': 'Needs review',
    'not-started': 'Not started',
  } as const

  const iconByStatus = {
    'complete': CircleCheck,
    'in-progress': Clock3,
    'needs-attention': CircleAlert,
    'not-started': CircleDot,
  } as const

  const classNameByStatus = {
    'complete': 'border-emerald-200 bg-emerald-50 text-emerald-900',
    'in-progress': 'border-sky-200 bg-sky-50 text-sky-900',
    'needs-attention': 'border-amber-200 bg-amber-50 text-amber-950',
    'not-started': 'border-slate-200 bg-slate-100 text-slate-700',
  } as const

  const Icon = iconByStatus[status]

  return (
    <Badge
      className={cn(
        'rounded-full border px-2.5 py-1 font-medium',
        classNameByStatus[status],
      )}
      variant="outline"
    >
      <Icon className="size-3.5" data-icon="inline-start" />
      {labelByStatus[status]}
    </Badge>
  )
}

function WorkspaceSectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="space-y-2 rounded-[1.75rem] border border-slate-200/80 bg-white/88 p-5 shadow-sm shadow-slate-950/5">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
        {title}
      </h2>
      <p className="max-w-3xl text-sm leading-6 text-slate-600">
        {description}
      </p>
    </div>
  )
}

export function TaxYearWorkspacePage({
  taxYear,
  initialProfile,
  initialResidencyPeriods,
  initialIncomeEvents,
  initialTaxPayments,
  initialTaxAdjustments,
  userEmail,
  userName,
}: TaxYearWorkspacePageProps) {
  const [profile, setProfile] = useState(initialProfile)
  const [residencyPeriods, setResidencyPeriods] = useState(initialResidencyPeriods)
  const [incomeEvents, setIncomeEvents] = useState(initialIncomeEvents)
  const [taxPayments, setTaxPayments] = useState(initialTaxPayments)
  const [taxAdjustments, setTaxAdjustments] = useState(initialTaxAdjustments)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const projection = buildProjectionSummary({
    profile,
    residencyPeriods,
    incomeEvents,
    taxPayments,
    taxAdjustments,
  })
  const timelineWarnings = getTimelineWarnings(residencyPeriods)
  const identity = userName.trim().length > 0 ? userName : userEmail
  const dashboard = buildWorkspaceDashboard({
    profileReady: Boolean(taxYear.profileReady || profile?.filingStatus || profile?.federalTaxResidence),
    residencyCount: residencyPeriods.length,
    incomeCount: incomeEvents.length,
    paymentCount: taxPayments.length,
    adjustmentCount: taxAdjustments.length,
    timelineWarningCount: timelineWarnings.length,
    unsupportedItemCount: projection.unsupportedItems.length,
    projectedRefundOrDueCents: projection.projectedRefundOrDueCents,
  })
  const [activeTab, setActiveTab] = useState<'overview' | 'personal-info' | 'residency' | 'income' | 'payments'>('overview')
  const balanceToneClassName = {
    'positive': 'text-emerald-700',
    'negative': 'text-rose-700',
    'neutral': 'text-slate-950',
  }[dashboard.balanceSummary.tone]

  async function handleSignOut() {
    setIsSigningOut(true)
    await authClient.signOut()
    window.location.assign('/login')
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#eef4ff_0%,_#f8fafc_28%,_#f5efe5_100%)] px-4 py-8 text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/92 shadow-[0_24px_80px_-48px_rgba(15,23,42,0.45)] backdrop-blur">
          <div className="grid gap-6 border-b border-slate-200/80 px-6 py-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Link className="inline-flex items-center gap-2 font-medium hover:text-slate-900" to="/dashboard">
                  <ArrowLeft className="size-4" />
                  All tax years
                </Link>
                <ChevronRight className="size-4" />
                <span>{taxYear.year} return workspace</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full px-3 py-1 capitalize" variant="secondary">
                  {taxYear.status}
                </Badge>
                <Badge className="rounded-full px-3 py-1" variant="outline">
                  <ScrollText className="size-3.5" data-icon="inline-start" />
                  {dashboard.completedSectionCount}
                  /
                  {dashboard.totalSectionCount}
                  {' '}
                  sections ready
                </Badge>
                <Badge className="rounded-full px-3 py-1" variant="outline">
                  {identity}
                </Badge>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {taxYear.label ?? `${taxYear.year} Tax Return Workspace`}
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                  Organize this filing year the way tax software does: confirm
                  the return setup, work through each section, and use the
                  summary to see what is finished versus what still needs
                  attention.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-[1.75rem] border border-slate-200/80 bg-slate-50/90 p-5">
              <div className="space-y-2">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  {dashboard.balanceSummary.label}
                </p>
                <p className={cn('text-3xl font-semibold tracking-tight', balanceToneClassName)}>
                  {formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
                </p>
                <p className="text-sm leading-6 text-slate-500">
                  Based on your current year-specific profile, residency, income,
                  payments, and manual offsets.
                </p>
              </div>

              <Button
                className="rounded-full"
                disabled={isSigningOut}
                onClick={() => void handleSignOut()}
                type="button"
                variant="outline"
              >
                <LogOut data-icon="inline-start" />
                {isSigningOut ? 'Signing out...' : 'Sign out'}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 px-6 py-5 md:grid-cols-2 xl:grid-cols-4">
            <SummaryMetric
              label="Gross income"
              supporting={`${incomeEvents.length} income entries recorded`}
              value={formatCurrencyFromCents(projection.grossIncomeCents)}
            />
            <SummaryMetric
              label="Taxes paid"
              supporting={`${taxPayments.length} payment events logged`}
              value={formatCurrencyFromCents(
                projection.federalPaymentsCents + projection.statePaymentsCents,
              )}
            />
            <SummaryMetric
              label="Projected liability"
              supporting="Federal and state estimate before refund or balance due"
              value={formatCurrencyFromCents(projection.projectedTotalLiabilityCents)}
            />
            <SummaryMetric
              label="Entries tracked"
              supporting="Combined residency, income, payments, and adjustments"
              value={`${residencyPeriods.length + incomeEvents.length + taxPayments.length + taxAdjustments.length}`}
            />
          </div>
        </section>

        <Tabs
          className="gap-6 xl:grid xl:grid-cols-[320px_minmax(0,1fr)]"
          onValueChange={value => setActiveTab(value as typeof activeTab)}
          orientation="vertical"
          value={activeTab}
        >
          <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
            <Card className="border-slate-200/80 bg-white/90 shadow-lg shadow-slate-950/5">
              <CardHeader className="gap-4">
                <div className="space-y-2">
                  <CardTitle className="text-xl">Filing checklist</CardTitle>
                  <CardDescription className="leading-6">
                    Move through each section the way a tax-prep dashboard
                    would: setup first, then residency, income, and offsets.
                  </CardDescription>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Return progress</span>
                    <span className="font-medium text-slate-950">
                      {dashboard.completionPercentage}
                      %
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-[width] duration-500"
                      style={{ width: `${dashboard.completionPercentage}%` }}
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <TabsList
                  className="flex h-auto w-full flex-col items-stretch gap-2 rounded-[1.5rem] bg-transparent p-0"
                  variant="line"
                >
                  {dashboard.sections.map(section => (
                    <TabsTrigger
                      className="w-full rounded-[1.25rem] border border-slate-200/80 bg-slate-50/70 px-4 py-4 text-left data-[state=active]:border-slate-900 data-[state=active]:bg-white data-[state=active]:shadow-[0_18px_40px_-32px_rgba(15,23,42,0.9)] data-[state=active]:after:hidden"
                      key={section.id}
                      value={section.id}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-950">
                            {section.label}
                          </p>
                          <p className="text-xs leading-5 text-slate-500">
                            {section.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <SectionStatusBadge status={section.status} />
                          <span className="text-xs font-medium text-slate-500">
                            {section.metricLabel}
                          </span>
                        </div>
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-950">Next up</p>
                  {dashboard.nextActionItems.length > 0
                    ? (
                        <ul className="space-y-2 text-sm text-slate-600">
                          {dashboard.nextActionItems.map(item => (
                            <li className="flex items-center gap-2" key={item}>
                              <CircleDot className="size-4 text-slate-400" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      )
                    : (
                        <p className="text-sm leading-6 text-slate-600">
                          Core sections are filled in. Review the return summary
                          and refine any unsupported items or assumptions.
                        </p>
                      )}
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0">
            <TabsContent className="mt-0 space-y-5" value="overview">
              <WorkspaceSectionHeading
                description="Use this summary the way you would in a tax-prep home screen: check progress, spot unsupported scenarios, and decide which section to open next."
                eyebrow="Return summary"
                title={`${taxYear.year} filing overview`}
              />

              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <ProjectionSummaryCard
                  projection={projection}
                  timelineWarnings={timelineWarnings}
                />

                <div className="space-y-5">
                  <Card className="border-slate-200/80 bg-white/90 shadow-lg shadow-slate-950/5">
                    <CardHeader className="gap-3">
                      <CardTitle className="text-xl">Current return state</CardTitle>
                      <CardDescription>
                        Snapshot of what is already in this filing year.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-slate-600">
                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <span>Personal information</span>
                        <span className="font-medium text-slate-950">
                          {dashboard.sections.find(section => section.id === 'personal-info')?.metricLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <span>Residency timeline</span>
                        <span className="font-medium text-slate-950">
                          {residencyPeriods.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <span>Income entries</span>
                        <span className="font-medium text-slate-950">
                          {incomeEvents.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <span>Payments and offsets</span>
                        <span className="font-medium text-slate-950">
                          {taxPayments.length + taxAdjustments.length}
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-slate-200/80 bg-white/90 shadow-lg shadow-slate-950/5">
                    <CardHeader className="gap-3">
                      <CardTitle className="text-xl">Where to work next</CardTitle>
                      <CardDescription>
                        Suggested order for building this return.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {dashboard.nextActionItems.length > 0
                        ? dashboard.nextActionItems.map(item => (
                            <div
                              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                              key={item}
                            >
                              <CircleDot className="size-4 text-slate-400" />
                              {item}
                            </div>
                          ))
                        : (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                              The main workflow sections are complete. Review
                              assumptions and unsupported items before relying on
                              the estimate.
                            </div>
                          )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent className="mt-0 space-y-5" value="personal-info">
              <WorkspaceSectionHeading
                description="This return keeps personal information inside the tax year so each filing season can carry different assumptions."
                eyebrow="Section 1"
                title="Personal information and filing assumptions"
              />
              <TaxProfileCard
                onSaved={savedProfile => startTransition(() => setProfile(savedProfile))}
                profile={profile}
                taxYearId={taxYear.id}
              />
            </TabsContent>

            <TabsContent className="mt-0 space-y-5" value="residency">
              <WorkspaceSectionHeading
                description="Use dated periods instead of a single static status so the return can explain federal and state residency changes over time."
                eyebrow="Section 2"
                title="Residency timeline"
              />
              <ResidencyTimelineCard
                onCreated={record => startTransition(() => setResidencyPeriods(current => [...current, record]))}
                periods={residencyPeriods}
                taxYearId={taxYear.id}
                taxYearNumber={taxYear.year}
              />
            </TabsContent>

            <TabsContent className="mt-0 space-y-5" value="income">
              <WorkspaceSectionHeading
                description="Capture every income item as a dated ledger entry so the year summary can trace where the estimate came from."
                eyebrow="Section 3"
                title="Income ledger"
              />
              <IncomeLedgerCard
                incomeEvents={incomeEvents}
                onCreated={record => startTransition(() => setIncomeEvents(current => [record, ...current]))}
                taxYearId={taxYear.id}
                taxYearNumber={taxYear.year}
              />
            </TabsContent>

            <TabsContent className="mt-0 space-y-5" value="payments">
              <WorkspaceSectionHeading
                description="Track withholding, estimates, credits, and adjustments together so the return summary can reconcile what you paid against what you may owe."
                eyebrow="Section 4"
                title="Payments, credits, and adjustments"
              />

              <div className="grid gap-5 2xl:grid-cols-2">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <Landmark className="size-4" />
                    Tax payments
                  </div>
                  <TaxPaymentsCard
                    onCreated={record => startTransition(() => setTaxPayments(current => [record, ...current]))}
                    taxPayments={taxPayments}
                    taxYearId={taxYear.id}
                    taxYearNumber={taxYear.year}
                  />
                </div>

                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <Sparkles className="size-4" />
                    Credits and adjustments
                  </div>
                  <TaxAdjustmentsCard
                    onCreated={record => startTransition(() => setTaxAdjustments(current => [record, ...current]))}
                    taxAdjustments={taxAdjustments}
                    taxYearId={taxYear.id}
                    taxYearNumber={taxYear.year}
                  />
                </div>
              </div>
            </TabsContent>
          </section>
        </Tabs>
      </div>
    </main>
  )
}
