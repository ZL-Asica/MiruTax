import type { ProjectionSummary } from '../types'

import { AlertTriangle, Calculator, CircleAlert } from 'lucide-react'

import { formatCurrencyFromCents } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'

interface ProjectionSummaryCardProps {
  projection: ProjectionSummary
  timelineWarnings: string[]
}

export function ProjectionSummaryCard({
  projection,
  timelineWarnings,
}: ProjectionSummaryCardProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Review estimate
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              This planning estimate is intentionally explicit about assumptions, missing data, and unsupported scenarios.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <Calculator className="size-3.5" />
            {formatCurrencyFromCents(projection.projectedRefundOrDueCents)}
          </div>
        </div>
      </div>

      <div className="grid gap-4 px-5 py-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Federal estimate
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-slate-50">
            {formatCurrencyFromCents(projection.federalSummary.refundOrDueCents)}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Liability
            {' '}
            {formatCurrencyFromCents(projection.federalSummary.liabilityCents)}
            {' '}
            • payments
            {' '}
            {formatCurrencyFromCents(projection.federalSummary.paymentsCents)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            State estimate
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-slate-50">
            {formatCurrencyFromCents(
              projection.stateSummaries.reduce(
                (total, summary) => total + summary.refundOrDueCents,
                0,
              ),
            )}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Liability
            {' '}
            {formatCurrencyFromCents(projection.projectedStateLiabilityCents)}
            {' '}
            • payments
            {' '}
            {formatCurrencyFromCents(projection.statePaymentsCents)}
          </p>
        </div>
      </div>

      {projection.stateSummaries.length > 0
        ? (
            <div className="px-5 pb-5">
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="min-w-full table-fixed text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                    <tr>
                      <th className="w-40 px-4 py-3 font-medium">State</th>
                      <th className="w-32 px-4 py-3 font-medium">Liability</th>
                      <th className="w-32 px-4 py-3 font-medium">Payments</th>
                      <th className="px-4 py-3 font-medium">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projection.stateSummaries.map(summary => (
                      <tr className="border-t border-slate-200 dark:border-slate-800" key={summary.stateCode}>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          <div className="font-medium text-slate-950 dark:text-slate-50">
                            {summary.stateLabel}
                          </div>
                          <div className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                            {summary.stateCode}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          {formatCurrencyFromCents(summary.liabilityCents)}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          {formatCurrencyFromCents(summary.paymentsCents)}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-950 dark:text-slate-50">
                          {formatCurrencyFromCents(summary.refundOrDueCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        : null}

      <div className="space-y-4 px-5 pb-5">
        {timelineWarnings.length > 0
          ? (
              <Alert variant="destructive">
                <AlertTriangle />
                <AlertTitle>Timeline warnings</AlertTitle>
                <AlertDescription>
                  <ul className="space-y-1">
                    {timelineWarnings.map(warning => (
                      <li className="break-words" key={warning}>{warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )
          : null}

        {projection.unsupportedItems.length > 0
          ? (
              <Alert className="border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
                <CircleAlert />
                <AlertTitle>Unsupported items still present</AlertTitle>
                <AlertDescription>
                  <ul className="space-y-1">
                    {projection.unsupportedItems.map(item => (
                      <li className="break-words" key={item}>{item}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )
          : null}

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Assumption trace
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {projection.assumptions.map(item => (
              <li className="break-words" key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <Alert className="border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100">
          <CircleAlert />
          <AlertTitle>Planning tool only</AlertTitle>
          <AlertDescription>
            This is a rough planning estimate, not tax, legal, or filing advice.
            Use it to monitor directionally and keep an audit trail of assumptions.
          </AlertDescription>
        </Alert>
      </div>
    </section>
  )
}
