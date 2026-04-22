import type { TaxAdjustmentFormValues, TaxAdjustmentRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import { LoaderCircle, Plus, Sparkles, Trash2 } from 'lucide-react'

import { useState } from 'react'

import { useCreateTaxAdjustmentForm } from '@/features/credits/hooks/use-create-tax-adjustment-form'
import { taxAdjustmentKindOptions } from '@/features/credits/schemas/tax-adjustment'
import { deleteTaxAdjustmentFn } from '@/features/credits/server/delete-tax-adjustment.functions'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface TaxAdjustmentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxAdjustments: TaxAdjustmentRecord[]
  onCreated: (record: TaxAdjustmentRecord) => void
  onDeleted: (recordId: string) => void
  title?: string
  description?: string
  submitLabel?: string
  emptyTitle?: string
  emptyDescription?: string
  defaultKind?: TaxAdjustmentFormValues['kind']
  allowedKinds?: TaxAdjustmentRecord['kind'][]
}

export function TaxAdjustmentsCard({
  taxYearId,
  taxYearNumber,
  taxAdjustments,
  onCreated,
  onDeleted,
  title = 'Capture deductions, credits, and overrides',
  description = 'Keep adjustments close to the return so the estimate stays explainable and auditable.',
  submitLabel = 'Add adjustment',
  emptyTitle = 'No adjustment entries yet',
  emptyDescription = 'Add deductions, credits, or overrides that should affect the estimate.',
  defaultKind = 'credit',
  allowedKinds,
}: TaxAdjustmentsCardProps) {
  const { form, submissionError } = useCreateTaxAdjustmentForm({
    defaultKind,
    taxYearId,
    taxYearNumber,
    onCreated,
  })
  const deleteTaxAdjustment = useServerFn(deleteTaxAdjustmentFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  const filteredAdjustments = allowedKinds === undefined
    ? taxAdjustments
    : taxAdjustments.filter(adjustment => allowedKinds.includes(adjustment.kind))
  const kindOptions = taxAdjustmentKindOptions.filter(option =>
    allowedKinds?.includes(option.value) ?? true,
  )
  const shouldShowKindField = kindOptions.length > 1

  async function handleDelete(adjustmentId: string) {
    if (!window.confirm('Delete this tax adjustment entry?')) {
      return
    }

    setDeletionError(null)
    setDeletingId(adjustmentId)

    try {
      await deleteTaxAdjustment({
        data: {
          taxYearId,
          adjustmentId,
        },
      })
      onDeleted(adjustmentId)
    }
    catch (caughtError) {
      setDeletionError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to delete this adjustment entry.',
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
              {title}
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {filteredAdjustments.length}
            {' '}
            entries
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1.35fr)_23rem]">
        <div className="min-w-0 border-b border-slate-200 xl:border-r xl:border-b-0 dark:border-slate-800">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Existing entries
            </p>
          </div>

          {filteredAdjustments.length === 0
            ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                  <Sparkles className="size-5 text-slate-400 dark:text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {emptyTitle}
                  </p>
                  <p className="mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {emptyDescription}
                  </p>
                </div>
              )
            : (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-fixed text-sm">
                    <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="w-32 px-4 py-3 font-medium">Date</th>
                        <th className="w-32 px-4 py-3 font-medium">Kind</th>
                        <th className="w-32 px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Label</th>
                        <th className="w-20 px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAdjustments.map(adjustment => (
                        <tr className="border-t border-slate-200 align-top dark:border-slate-800" key={adjustment.id}>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {formatShortDate(adjustment.eventDate)}
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-200">
                            {adjustment.kind.replaceAll('-', ' ')}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-950 dark:text-slate-50">
                            {formatCurrencyFromCents(adjustment.amountCents)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="min-w-0 break-words text-slate-700 dark:text-slate-200">
                              {adjustment.label}
                            </div>
                            {adjustment.notes
                              ? (
                                  <div className="mt-1 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {adjustment.notes}
                                  </div>
                                )
                              : null}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              aria-label={`Delete adjustment ${adjustment.label}`}
                              disabled={deletingId === adjustment.id}
                              onClick={() => void handleDelete(adjustment.id)}
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              {deletingId === adjustment.id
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
              Add entry
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Use concise labels and keep notes short so rows stay readable.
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
              {shouldShowKindField
                ? (
                    <form.Field name="kind">
                      {field => (
                        <Field>
                          <FieldLabel htmlFor="adjustment-kind">Kind</FieldLabel>
                          <Select
                            id="adjustment-kind"
                            onChange={event => field.handleChange(event.target.value as TaxAdjustmentRecord['kind'])}
                            value={field.state.value}
                          >
                            {kindOptions.map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </Select>
                        </Field>
                      )}
                    </form.Field>
                  )
                : null}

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
                      placeholder="Saver's credit, HSA deduction, manual correction"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="notes">
                {field => (
                  <Field>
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
                    <AlertTitle>Could not save this entry</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            {deletionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not delete this entry</AlertTitle>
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
                          {submitLabel}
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
