import type { TaxAdjustmentRecord } from '../types'

import { LoaderCircle, Plus, Sparkles } from 'lucide-react'

import { useCreateTaxAdjustmentForm } from '@/features/credits/hooks/use-create-tax-adjustment-form'
import { taxAdjustmentKindOptions } from '@/features/credits/schemas/tax-adjustment'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface TaxAdjustmentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxAdjustments: TaxAdjustmentRecord[]
  onCreated: (record: TaxAdjustmentRecord) => void
}

export function TaxAdjustmentsCard({
  taxYearId,
  taxYearNumber,
  taxAdjustments,
  onCreated,
}: TaxAdjustmentsCardProps) {
  const { form, submissionError } = useCreateTaxAdjustmentForm({
    taxYearId,
    taxYearNumber,
    onCreated,
  })

  return (
    <Card className="border-white/60 bg-white/92 shadow-lg shadow-slate-950/5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge className="w-fit rounded-full" variant="secondary">
              Credits and adjustments
            </Badge>
            <CardTitle>Capture manual offsets</CardTitle>
          </div>
          <Badge className="rounded-full" variant="outline">
            {taxAdjustments.length}
            {' '}
            entries
          </Badge>
        </div>
        <CardDescription>
          Record credits, deductions, adjustments, and manual overrides that
          should alter the rough estimate.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <form
          className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup className="md:grid-cols-2">
            <form.Field name="kind">
              {field => (
                <Field>
                  <FieldLabel htmlFor="adjustment-kind">Kind</FieldLabel>
                  <Select
                    id="adjustment-kind"
                    onChange={event => field.handleChange(event.target.value as TaxAdjustmentRecord['kind'])}
                    value={field.state.value}
                  >
                    {taxAdjustmentKindOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </form.Field>

            <form.Field name="amount">
              {field => (
                <Field>
                  <FieldLabel htmlFor="adjustment-amount">Amount</FieldLabel>
                  <Input
                    id="adjustment-amount"
                    inputMode="decimal"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="350.00"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="eventDate">
              {field => (
                <Field>
                  <FieldLabel htmlFor="adjustment-date">Effective date</FieldLabel>
                  <Input
                    id="adjustment-date"
                    onChange={event => field.handleChange(event.target.value)}
                    type="date"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="label">
              {field => (
                <Field>
                  <FieldLabel htmlFor="adjustment-label">Label</FieldLabel>
                  <Input
                    id="adjustment-label"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Saver's credit, LTLC, manual correction"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="notes">
              {field => (
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="adjustment-notes">Notes</FieldLabel>
                  <Input
                    id="adjustment-notes"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Optional explanation or source"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {submissionError !== null
            ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not save credit or adjustment</AlertTitle>
                  <AlertDescription>{submissionError}</AlertDescription>
                </Alert>
              )
            : null}

          <form.Subscribe
            selector={state => ({
              canSubmit: state.canSubmit,
              isSubmitting: state.isSubmitting,
            })}
          >
            {state => (
              <Button
                className="rounded-full"
                disabled={!state.canSubmit || state.isSubmitting}
                type="submit"
              >
                {state.isSubmitting
                  ? (
                      <>
                        <LoaderCircle className="animate-spin" data-icon="inline-start" />
                        Saving entry...
                      </>
                    )
                  : (
                      <>
                        <Plus data-icon="inline-start" />
                        Add credit or adjustment
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>
        </form>

        {taxAdjustments.length === 0
          ? (
              <Alert>
                <Sparkles />
                <AlertTitle>No credits or adjustments yet</AlertTitle>
                <AlertDescription>
                  Add deductions, credits, and manual overrides when you need the
                  projection to move beyond raw income and tax-paid totals.
                </AlertDescription>
              </Alert>
            )
          : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Kind</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Label</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxAdjustments.map(adjustment => (
                      <tr className="border-t border-slate-200" key={adjustment.id}>
                        <td className="px-4 py-3">{formatShortDate(adjustment.eventDate)}</td>
                        <td className="px-4 py-3 capitalize">
                          {adjustment.kind.replaceAll('-', ' ')}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {formatCurrencyFromCents(adjustment.amountCents)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {adjustment.label}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </CardContent>
    </Card>
  )
}
