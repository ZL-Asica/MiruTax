import type { TaxYearRecord } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'

import { Link } from '@tanstack/react-router'
import { ArrowLeft, ChevronRight, LogOut } from 'lucide-react'

import { startTransition, useState } from 'react'

import { TaxAdjustmentsCard } from '@/features/credits/components/TaxAdjustmentsCard'
import { IncomeLedgerCard } from '@/features/income/components/IncomeLedgerCard'
import { TaxProfileCard } from '@/features/profile/components/TaxProfileCard'
import { ProjectionSummaryCard } from '@/features/projections/components/ProjectionSummaryCard'
import { buildProjectionSummary } from '@/features/projections/lib/build-projection-summary'
import { ResidencyTimelineCard } from '@/features/residency/components/ResidencyTimelineCard'
import { getTimelineWarnings } from '@/features/residency/lib/timeline'
import { TaxPaymentsCard } from '@/features/tax-payments/components/TaxPaymentsCard'
import { authClient } from '@/shared/lib/auth-client'
import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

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
    <Card className="border-white/60 bg-white/92 shadow-lg shadow-slate-950/5">
      <CardContent className="space-y-2 p-5">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-950">{value}</p>
        <p className="text-sm text-slate-500">{supporting}</p>
      </CardContent>
    </Card>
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

  async function handleSignOut() {
    setIsSigningOut(true)
    await authClient.signOut()
    window.location.assign('/login')
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#f3f6ff_0%,_#f6efe4_40%,_#ffffff_100%)] px-4 py-8 text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Card className="border-white/70 bg-white/88 shadow-2xl shadow-slate-950/6">
          <CardHeader className="gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <Link className="inline-flex items-center gap-2 hover:text-slate-900" to="/dashboard">
                    <ArrowLeft className="size-4" />
                    All tax years
                  </Link>
                  <ChevronRight className="size-4" />
                  <span>{taxYear.year}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="rounded-full px-3 py-1" variant="secondary">
                    {taxYear.status}
                  </Badge>
                  <Badge className="rounded-full px-3 py-1" variant="outline">
                    {identity}
                  </Badge>
                </div>
                <CardTitle className="font-serif text-4xl leading-tight sm:text-5xl">
                  {taxYear.label ?? `${taxYear.year} Tax Year`}
                </CardTitle>
                <CardDescription className="max-w-3xl text-base leading-7">
                  This workspace owns the personal information, residency
                  periods, ledger events, taxes paid, credits, and rough
                  projection for one filing year.
                </CardDescription>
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
          </CardHeader>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryMetric
            label="Gross income"
            supporting={`${incomeEvents.length} income events recorded`}
            value={formatCurrencyFromCents(projection.grossIncomeCents)}
          />
          <SummaryMetric
            label="Taxes paid"
            supporting={`${taxPayments.length} federal/state payment events`}
            value={formatCurrencyFromCents(
              projection.federalPaymentsCents + projection.statePaymentsCents,
            )}
          />
          <SummaryMetric
            label="Projected liability"
            supporting="Rough federal + state estimate before refund/due"
            value={formatCurrencyFromCents(projection.projectedTotalLiabilityCents)}
          />
          <SummaryMetric
            label="Projected refund or due"
            supporting="Positive means refund, negative means balance due"
            value={formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
          <div className="flex flex-col gap-6">
            <TaxProfileCard
              onSaved={savedProfile => startTransition(() => setProfile(savedProfile))}
              profile={profile}
              taxYearId={taxYear.id}
            />
            <ProjectionSummaryCard
              projection={projection}
              timelineWarnings={timelineWarnings}
            />
          </div>

          <div className="flex flex-col gap-6">
            <ResidencyTimelineCard
              onCreated={record => startTransition(() => setResidencyPeriods(current => [...current, record]))}
              periods={residencyPeriods}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
            <IncomeLedgerCard
              incomeEvents={incomeEvents}
              onCreated={record => startTransition(() => setIncomeEvents(current => [record, ...current]))}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
            <TaxPaymentsCard
              onCreated={record => startTransition(() => setTaxPayments(current => [record, ...current]))}
              taxPayments={taxPayments}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
            <TaxAdjustmentsCard
              onCreated={record => startTransition(() => setTaxAdjustments(current => [record, ...current]))}
              taxAdjustments={taxAdjustments}
              taxYearId={taxYear.id}
              taxYearNumber={taxYear.year}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
