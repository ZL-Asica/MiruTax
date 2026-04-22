import type { ResidencyPeriodRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import { LoaderCircle, MapPinned, Plus, Trash2 } from 'lucide-react'

import { useState } from 'react'

import { useCreateResidencyPeriodForm } from '@/features/residency/hooks/use-create-residency-period-form'
import {
  federalResidencyStatusOptions,
  stateResidencyStatusOptions,
} from '@/features/residency/schemas/residency-period'
import { deleteResidencyPeriodFn } from '@/features/residency/server/delete-residency-period.functions'
import { formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface ResidencyTimelineCardProps {
  taxYearId: string
  taxYearNumber: number
  periods: ResidencyPeriodRecord[]
  onCreated: (record: ResidencyPeriodRecord) => void
  onDeleted: (recordId: string) => void
}

export function ResidencyTimelineCard({
  taxYearId,
  taxYearNumber,
  periods,
  onCreated,
  onDeleted,
}: ResidencyTimelineCardProps) {
  const { form, submissionError } = useCreateResidencyPeriodForm({
    taxYearId,
    taxYearNumber,
    onCreated,
  })
  const deleteResidencyPeriod = useServerFn(deleteResidencyPeriodFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  async function handleDelete(periodId: string) {
    if (!window.confirm('Delete this residency period?')) {
      return
    }

    setDeletionError(null)
    setDeletingId(periodId)

    try {
      await deleteResidencyPeriod({
        data: {
          taxYearId,
          periodId,
        },
      })
      onDeleted(periodId)
    }
    catch (caughtError) {
      setDeletionError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to delete this residency period.',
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
              Residency timeline
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Record federal and state residency changes as dated rows rather than one static assumption.
            </p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {periods.length}
            {' '}
            periods
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1.3fr)_23rem]">
        <div className="min-w-0 border-b border-slate-200 xl:border-r xl:border-b-0 dark:border-slate-800">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Existing timeline rows
            </p>
          </div>

          {periods.length === 0
            ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                  <MapPinned className="size-5 text-slate-400 dark:text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                    No residency periods yet
                  </p>
                  <p className="mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Add federal tax status changes and any state residency spans for this year.
                  </p>
                </div>
              )
            : (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-fixed text-sm">
                    <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="w-28 px-4 py-3 font-medium">Scope</th>
                        <th className="w-36 px-4 py-3 font-medium">Status</th>
                        <th className="w-52 px-4 py-3 font-medium">Coverage</th>
                        <th className="px-4 py-3 font-medium">Notes</th>
                        <th className="w-20 px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {periods.map(period => (
                        <tr className="border-t border-slate-200 align-top dark:border-slate-800" key={period.id}>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                            {period.jurisdiction === 'federal'
                              ? 'Federal'
                              : period.stateCode ?? 'State'}
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-200">
                            {period.status.replaceAll('-', ' ')}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {formatShortDate(period.startDate)}
                            {' '}
                            to
                            {' '}
                            {formatShortDate(period.endDate)}
                          </td>
                          <td className="px-4 py-3 break-words text-slate-600 dark:text-slate-300">
                            {period.notes ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              aria-label={`Delete residency period starting ${formatShortDate(period.startDate)}`}
                              disabled={deletingId === period.id}
                              onClick={() => void handleDelete(period.id)}
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              {deletingId === period.id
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
              Add timeline row
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Use one row per status change. Keep notes short so the timeline remains scannable.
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
              <form.Field name="jurisdiction">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="residency-jurisdiction">Jurisdiction</FieldLabel>
                    <Select
                      id="residency-jurisdiction"
                      onChange={event => field.handleChange(event.target.value as 'federal' | 'state')}
                      value={field.state.value}
                    >
                      <option value="federal">Federal</option>
                      <option value="state">State</option>
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Subscribe selector={state => state.values.jurisdiction}>
                {jurisdiction => (
                  <form.Field name="status">
                    {field => (
                      <Field>
                        <FieldLabel htmlFor="residency-status">Status</FieldLabel>
                        <Select
                          id="residency-status"
                          onChange={event => field.handleChange(event.target.value)}
                          value={field.state.value}
                        >
                          <option value="">
                            {jurisdiction === 'federal'
                              ? 'Select a federal status'
                              : 'Select a state status'}
                          </option>
                          {(jurisdiction === 'federal'
                            ? federalResidencyStatusOptions
                            : stateResidencyStatusOptions)
                            .map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                        </Select>
                      </Field>
                    )}
                  </form.Field>
                )}
              </form.Subscribe>

              <form.Field name="startDate">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="residency-start-date">Start date</FieldLabel>
                    <Input
                      id="residency-start-date"
                      onChange={event => field.handleChange(event.target.value)}
                      type="date"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="endDate">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="residency-end-date">End date</FieldLabel>
                    <Input
                      id="residency-end-date"
                      onChange={event => field.handleChange(event.target.value)}
                      type="date"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Subscribe selector={state => state.values.jurisdiction}>
                {jurisdiction => jurisdiction === 'state'
                  ? (
                      <form.Field name="stateCode">
                        {field => (
                          <Field>
                            <FieldLabel htmlFor="residency-state-code">State code</FieldLabel>
                            <Input
                              id="residency-state-code"
                              maxLength={2}
                              onChange={event => field.handleChange(event.target.value)}
                              placeholder="IL"
                              value={field.state.value}
                            />
                            <FieldDescription>Two-letter state code.</FieldDescription>
                          </Field>
                        )}
                      </form.Field>
                    )
                  : null}
              </form.Subscribe>

              <form.Field name="notes">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="residency-notes">Notes</FieldLabel>
                    <Input
                      id="residency-notes"
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Moved midyear, treaty shift, or supporting note"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>
            </FieldGroup>

            {submissionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not save this residency row</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            {deletionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not delete this residency row</AlertTitle>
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
                          Add period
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
