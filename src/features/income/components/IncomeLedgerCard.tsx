import type { IncomeEventRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import { LoaderCircle, Plus, Trash2, WalletCards } from 'lucide-react'

import { useState } from 'react'

import { useCreateIncomeEventForm } from '@/features/income/hooks/use-create-income-event-form'
import { incomeCategoryOptions } from '@/features/income/schemas/income-event'
import { deleteIncomeEventFn } from '@/features/income/server/delete-income-event.functions'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface IncomeLedgerCardProps {
  taxYearId: string
  taxYearNumber: number
  incomeEvents: IncomeEventRecord[]
  onCreated: (record: IncomeEventRecord) => void
  onDeleted: (recordId: string) => void
}

export function IncomeLedgerCard({
  taxYearId,
  taxYearNumber,
  incomeEvents,
  onCreated,
  onDeleted,
}: IncomeLedgerCardProps) {
  const { form, submissionError } = useCreateIncomeEventForm({
    taxYearId,
    taxYearNumber,
    onCreated,
  })
  const deleteIncomeEvent = useServerFn(deleteIncomeEventFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  async function handleDelete(eventId: string) {
    if (!window.confirm('Delete this income entry?')) {
      return
    }

    setDeletionError(null)
    setDeletingId(eventId)

    try {
      await deleteIncomeEvent({
        data: {
          taxYearId,
          eventId,
        },
      })
      onDeleted(eventId)
    }
    catch (caughtError) {
      setDeletionError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to delete this income entry.',
      )
    }
    finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Income entries
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Track each income item as a dated row so the return summary can
              explain how the estimate was built.
            </p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {incomeEvents.length}
            {' '}
            entries
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1.4fr)_23rem]">
        <div className="min-w-0 border-b border-slate-200 xl:border-r xl:border-b-0 dark:border-slate-800">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Existing income rows
            </p>
          </div>

          {incomeEvents.length === 0
            ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                  <WalletCards className="size-5 text-slate-400 dark:text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                    No income entries yet
                  </p>
                  <p className="mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Start with salary, interest, dividends, gains, or other
                    income as it occurred during the year.
                  </p>
                </div>
              )
            : (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-fixed text-sm">
                    <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="w-28 px-4 py-3 font-medium">Date</th>
                        <th className="w-36 px-4 py-3 font-medium">Category</th>
                        <th className="w-32 px-4 py-3 font-medium">Amount</th>
                        <th className="w-24 px-4 py-3 font-medium">State</th>
                        <th className="px-4 py-3 font-medium">Description</th>
                        <th className="w-20 px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incomeEvents.map(event => (
                        <tr className="border-t border-slate-200 align-top dark:border-slate-800" key={event.id}>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {formatShortDate(event.eventDate)}
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-200">
                            {event.category.replaceAll('-', ' ')}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-950 dark:text-slate-50">
                            {formatCurrencyFromCents(event.amountCents)}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {event.sourceState ?? '—'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="min-w-0 break-words text-slate-700 dark:text-slate-200">
                              {event.description ?? '—'}
                            </div>
                            {event.notes
                              ? (
                                  <div className="mt-1 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {event.notes}
                                  </div>
                                )
                              : null}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              aria-label={`Delete income entry from ${formatShortDate(event.eventDate)}`}
                              disabled={deletingId === event.id}
                              onClick={() => void handleDelete(event.id)}
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              {deletingId === event.id
                                ? <LoaderCircle className="animate-spin" />
                                : <Trash2 />}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
        </div>

        <div className="bg-slate-50/70 px-5 py-5 dark:bg-slate-900/40">
          <div className="mb-4">
            <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Add income
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep row labels short and use notes only when sourcing needs extra context.
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup className="gap-4">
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
                    <AlertTitle>Could not save this income entry</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            {deletionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not delete this income entry</AlertTitle>
                    <AlertDescription>{deletionError}</AlertDescription>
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
                  className="min-w-[10rem]"
                  disabled={!state.canSubmit || state.isSubmitting}
                  type="submit"
                >
                  {state.isSubmitting
                    ? (
                        <>
                          <LoaderCircle className="animate-spin" data-icon="inline-start" />
                          Saving…
                        </>
                      )
                    : (
                        <>
                          <Plus data-icon="inline-start" />
                          Add income
                        </>
                      )}
                </Button>
              )}
            </form.Subscribe>
          </form>
        </div>
      </div>
    </section>
  )
}
