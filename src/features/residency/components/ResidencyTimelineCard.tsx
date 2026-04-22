import type { ResidencyPeriodRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import {
  LoaderCircle,
  MapPinned,
  Plus,
  Trash2,
} from 'lucide-react'

import { useState } from 'react'

import { useCreateResidencyPeriodForm } from '@/features/residency/hooks/use-create-residency-period-form'
import {
  federalResidencyStatusOptions,
  stateResidencyStatusOptions,
} from '@/features/residency/schemas/residency-period'
import { deleteResidencyPeriodFn } from '@/features/residency/server/delete-residency-period.functions'
import { confirmDestructiveAction } from '@/shared/lib/confirm'
import { formatShortDate } from '@/shared/lib/formatters'
import { usStateComboboxOptions } from '@/shared/lib/us-state-options'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { OptionCombobox } from '@/shared/ui/option-combobox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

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
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { form, submissionError } = useCreateResidencyPeriodForm({
    taxYearId,
    taxYearNumber,
    onCreated: (record) => {
      onCreated(record)
      setIsDialogOpen(false)
    },
  })
  const deleteResidencyPeriod = useServerFn(deleteResidencyPeriodFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  async function handleDelete(periodId: string) {
    if (!confirmDestructiveAction('Delete this residency period?')) {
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
              Record federal and state residency changes as dated rows instead of one static assumption.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {periods.length}
              {' '}
              periods
            </div>
            <Button onClick={() => setIsDialogOpen(true)} type="button" variant="outline">
              <Plus />
              Add timeline row
            </Button>
          </div>
        </div>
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

      {deletionError !== null
        ? (
            <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <Alert variant="destructive">
                <AlertTitle>Could not delete timeline row</AlertTitle>
                <AlertDescription>{deletionError}</AlertDescription>
              </Alert>
            </div>
          )
        : null}

      <Dialog onOpenChange={setIsDialogOpen} open={isDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add residency timeline row</DialogTitle>
            <DialogDescription>
              Use one row per federal or state status change so the estimate can explain tax identity over the full year.
            </DialogDescription>
          </DialogHeader>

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
                    <FieldLabel>Jurisdiction</FieldLabel>
                    <Select
                      onValueChange={value =>
                        field.handleChange(value as 'federal' | 'state')}
                      value={field.state.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a scope" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="federal">Federal</SelectItem>
                        <SelectItem value="state">State</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Subscribe selector={state => state.values.jurisdiction}>
                {jurisdiction => (
                  <form.Field name="status">
                    {field => (
                      <Field>
                        <FieldLabel>Status</FieldLabel>
                        <Select onValueChange={field.handleChange} value={field.state.value}>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={jurisdiction === 'federal'
                                ? 'Select a federal status'
                                : 'Select a state status'}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {(jurisdiction === 'federal'
                              ? federalResidencyStatusOptions
                              : stateResidencyStatusOptions)
                              .map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    )}
                  </form.Field>
                )}
              </form.Subscribe>

              <div className="grid gap-4 md:grid-cols-2">
                <form.Field name="startDate">
                  {field => (
                    <Field>
                      <FieldLabel>Start date</FieldLabel>
                      <DatePicker onChange={field.handleChange} value={field.state.value} />
                    </Field>
                  )}
                </form.Field>

                <form.Field name="endDate">
                  {field => (
                    <Field>
                      <FieldLabel>End date</FieldLabel>
                      <DatePicker onChange={field.handleChange} value={field.state.value} />
                    </Field>
                  )}
                </form.Field>
              </div>

              <form.Subscribe selector={state => state.values.jurisdiction}>
                {jurisdiction => jurisdiction === 'state'
                  ? (
                      <form.Field name="stateCode">
                        {field => (
                          <Field>
                            <FieldLabel>State code</FieldLabel>
                            <OptionCombobox
                              onChange={field.handleChange}
                              options={usStateComboboxOptions}
                              placeholder="Search a state"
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
                    <FieldLabel>Notes</FieldLabel>
                    <Textarea
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Moved midyear, treaty shift, or supporting note"
                      rows={3}
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>
            </FieldGroup>

            {submissionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not save the timeline row</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
              <Button disabled={form.state.isSubmitting} type="submit">
                {form.state.isSubmitting
                  ? (
                      <>
                        <LoaderCircle className="animate-spin" />
                        Saving…
                      </>
                    )
                  : (
                      <>
                        <Plus />
                        Add timeline row
                      </>
                    )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
