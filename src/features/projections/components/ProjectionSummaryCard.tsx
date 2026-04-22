import type { ProjectionSummary } from '../types'

import { AlertTriangle, Calculator, CircleAlert } from 'lucide-react'

import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

interface ProjectionSummaryCardProps {
  projection: ProjectionSummary
  timelineWarnings: string[]
}

export function ProjectionSummaryCard({
  projection,
  timelineWarnings,
}: ProjectionSummaryCardProps) {
  return (
    <Card className="border-white/60 bg-white/92 shadow-lg shadow-slate-950/5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge className="w-fit rounded-full" variant="secondary">
              Projection v1
            </Badge>
            <CardTitle>Rough liability and refund preview</CardTitle>
          </div>
          <Badge className="rounded-full" variant="outline">
            <Calculator data-icon="inline-start" />
            {formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
          </Badge>
        </div>
        <CardDescription>
          This version is intentionally rough. It shows the estimate, the
          assumptions feeding it, and unsupported cases instead of hiding them.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Projected liability</p>
            <p className="mt-2 text-2xl font-semibold">
              {formatCurrencyFromCents(projection.projectedTotalLiabilityCents)}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Federal
              {' '}
              {formatCurrencyFromCents(projection.projectedFederalLiabilityCents)}
              {' '}
              + state
              {' '}
              {formatCurrencyFromCents(projection.projectedStateLiabilityCents)}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Taxes already recorded</p>
            <p className="mt-2 text-2xl font-semibold">
              {formatCurrencyFromCents(
                projection.federalPaymentsCents + projection.statePaymentsCents,
              )}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Federal
              {' '}
              {formatCurrencyFromCents(projection.federalPaymentsCents)}
              {' '}
              + state
              {' '}
              {formatCurrencyFromCents(projection.statePaymentsCents)}
            </p>
          </div>
        </div>

        {timelineWarnings.length > 0
          ? (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle>Timeline guardrails</AlertTitle>
                <AlertDescription>
                  <ul className="space-y-1">
                    {timelineWarnings.map(warning => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )
          : null}

        {projection.unsupportedItems.length > 0
          ? (
              <Alert>
                <CircleAlert />
                <AlertTitle>Unsupported items still present</AlertTitle>
                <AlertDescription>
                  <ul className="space-y-1">
                    {projection.unsupportedItems.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )
          : null}

        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/80 p-4">
          <p className="text-sm font-medium text-slate-700">Assumption trace</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            {projection.assumptions.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <Alert className="border-amber-200 bg-amber-50 text-amber-950">
          <CircleAlert />
          <AlertTitle>Planning software only</AlertTitle>
          <AlertDescription>
            This is a rough planning estimate, not tax, legal, or filing advice.
            Use it to monitor directionally and keep an audit trail of your
            assumptions.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
