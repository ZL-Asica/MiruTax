import type { IncomeEventRecord } from '../types'

import { LoaderCircle, Plus, WalletCards } from 'lucide-react'

import { useCreateIncomeEventForm } from '@/features/income/hooks/use-create-income-event-form'
import { incomeCategoryOptions } from '@/features/income/schemas/income-event'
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

interface IncomeLedgerCardProps {
  taxYearId: string
  taxYearNumber: number
  incomeEvents: IncomeEventRecord[]
  onCreated: (record: IncomeEventRecord) => void
}

export function IncomeLedgerCard({
  taxYearId,
  taxYearNumber,
  incomeEvents,
  onCreated,
}: IncomeLedgerCardProps) {
  const { form, submissionError } = useCreateIncomeEventForm({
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
              Income ledger
            </Badge>
            <CardTitle>Record income events</CardTitle>
          </div>
          <Badge className="rounded-full" variant="outline">
            {incomeEvents.length}
            {' '}
            entries
          </Badge>
        </div>
        <CardDescription>
          Keep salary, interest, dividends, gains, and other income as dated
          ledger events so the projection can explain itself.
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
            <form.Field name="category">
              {field => (
                <Field>
                  <FieldLabel htmlFor="income-category">Category</FieldLabel>
                  <Select
                    id="income-category"
                    onChange={event => field.handleChange(event.target.value as IncomeEventRecord['category'])}
                    value={field.state.value}
                  >
                    {incomeCategoryOptions.map(option => (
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
                  <FieldLabel htmlFor="income-amount">Amount</FieldLabel>
                  <Input
                    id="income-amount"
                    inputMode="decimal"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="1200.00"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="eventDate">
              {field => (
                <Field>
                  <FieldLabel htmlFor="income-event-date">Date</FieldLabel>
                  <Input
                    id="income-event-date"
                    onChange={event => field.handleChange(event.target.value)}
                    type="date"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="sourceState">
              {field => (
                <Field>
                  <FieldLabel htmlFor="income-source-state">Source state</FieldLabel>
                  <Input
                    id="income-source-state"
                    maxLength={2}
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="GA"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="description">
              {field => (
                <Field>
                  <FieldLabel htmlFor="income-description">Description</FieldLabel>
                  <Input
                    id="income-description"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Employer payroll, bank interest, brokerage"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="notes">
              {field => (
                <Field>
                  <FieldLabel htmlFor="income-notes">Notes</FieldLabel>
                  <Input
                    id="income-notes"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Optional sourcing or classification note"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {submissionError !== null
            ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not save income event</AlertTitle>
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
                        Saving income...
                      </>
                    )
                  : (
                      <>
                        <Plus data-icon="inline-start" />
                        Add income event
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>
        </form>

        {incomeEvents.length === 0
          ? (
              <Alert>
                <WalletCards />
                <AlertTitle>No income events yet</AlertTitle>
                <AlertDescription>
                  Start with salary, interest, dividends, gains, or other income
                  as they occurred during the year.
                </AlertDescription>
              </Alert>
            )
          : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Source</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incomeEvents.map(event => (
                      <tr className="border-t border-slate-200" key={event.id}>
                        <td className="px-4 py-3">{formatShortDate(event.eventDate)}</td>
                        <td className="px-4 py-3 capitalize">
                          {event.category.replaceAll('-', ' ')}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {formatCurrencyFromCents(event.amountCents)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {event.sourceState ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {event.description ?? event.notes ?? '—'}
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
