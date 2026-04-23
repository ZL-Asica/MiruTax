import type { ColumnDef } from '@tanstack/react-table'
import type { ResidencyPeriodRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import {
  LoaderCircle,
  MapPinned,
  PencilLine,
  Plus,
  Trash2,
} from 'lucide-react'

import { useCallback, useMemo, useState } from 'react'

import { useCreateResidencyPeriodForm } from '@/features/residency/hooks/use-create-residency-period-form'
import {
  federalResidencyStatusOptions,
  stateResidencyStatusOptions,
  stateTaxTreatmentOptions,
} from '@/features/residency/schemas/residency-period'
import { deleteResidencyPeriodFn } from '@/features/residency/server/delete-residency-period.functions'
import { confirmDestructiveAction } from '@/shared/lib/confirm'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { getStateLabel, usStateComboboxOptions } from '@/shared/lib/us-state-options'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { DataTable, DataTableColumnHeader } from '@/shared/ui/data-table'
import { DatePicker } from '@/shared/ui/date-picker'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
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
  onUpdated: (record: ResidencyPeriodRecord) => void
  onDeleted: (recordId: string) => void
}

function getStatusLabel(period: ResidencyPeriodRecord) {
  const options = period.jurisdiction === 'federal'
    ? federalResidencyStatusOptions
    : stateResidencyStatusOptions

  return options.find(option => option.value === period.status)?.label
    ?? period.status.replaceAll('-', ' ')
}

function getStateSetupLabel(period: ResidencyPeriodRecord) {
  if (period.jurisdiction !== 'state') {
    return 'Federal row'
  }

  const residenceLabel = getStateLabel(period.stateCode) ?? period.stateCode ?? 'State not set'
  const sourceLabel = getStateLabel(period.sourceStateCode) ?? period.sourceStateCode
  const treatmentLabel = stateTaxTreatmentOptions.find(
    option => option.value === period.stateTaxTreatment,
  )?.label ?? 'Tax treatment not set'
  const parts = [residenceLabel]

  if (sourceLabel !== undefined && sourceLabel !== residenceLabel) {
    parts.push(`Source ${sourceLabel}`)
  }

  parts.push(treatmentLabel)

  if (period.stateStandardDeductionCents !== undefined) {
    parts.push(`Deduction ${formatCurrencyFromCents(period.stateStandardDeductionCents)}`)
  }

  if (period.stateFlatRateBasisPoints !== undefined) {
    parts.push(`Rate ${(period.stateFlatRateBasisPoints / 100).toFixed(2)}%`)
  }

  if (period.stateCapitalGainsRateBasisPoints !== undefined) {
    parts.push(`Gains ${(period.stateCapitalGainsRateBasisPoints / 100).toFixed(2)}%`)
  }

  return parts.join(' • ')
}

export function ResidencyTimelineCard({
  taxYearId,
  taxYearNumber,
  periods,
  onCreated,
  onUpdated,
  onDeleted,
}: ResidencyTimelineCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPeriod, setEditingPeriod] = useState<ResidencyPeriodRecord | null>(null)
  const { form, submissionError } = useCreateResidencyPeriodForm({
    period: editingPeriod,
    taxYearId,
    taxYearNumber,
    onSaved: (record) => {
      if (editingPeriod === null) {
        onCreated(record)
      }
      else {
        onUpdated(record)
      }

      setIsDialogOpen(false)
      setEditingPeriod(null)
    },
  })
  const deleteResidencyPeriod = useServerFn(deleteResidencyPeriodFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  const handleDelete = useCallback(async (periodId: string) => {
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
  }, [onDeleted, deleteResidencyPeriod, taxYearId])

  function handleCreateOpen() {
    setEditingPeriod(null)
    setIsDialogOpen(true)
  }

  function handleEditOpen(period: ResidencyPeriodRecord) {
    setEditingPeriod(period)
    setIsDialogOpen(true)
  }

  const columns = useMemo<ColumnDef<ResidencyPeriodRecord>[]>(() => [
    {
      accessorFn: row => row.jurisdiction === 'federal'
        ? 'Federal'
        : getStateLabel(row.stateCode) ?? row.stateCode ?? 'State',
      id: 'scope',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Scope" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-28 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => row.original.jurisdiction === 'federal'
        ? 'Federal'
        : getStateLabel(row.original.stateCode) ?? row.original.stateCode ?? 'State',
    },
    {
      accessorFn: row => getStatusLabel(row),
      id: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-40 px-4 py-3',
        cellClassName: 'px-4 py-3 text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => getStatusLabel(row.original),
    },
    {
      accessorFn: row => row.startDate.getTime(),
      id: 'coverage',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Coverage" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-52 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap',
      },
      cell: ({ row }) => (
        <>
          {formatShortDate(row.original.startDate)}
          {' '}
          to
          {' '}
          {formatShortDate(row.original.endDate)}
        </>
      ),
    },
    {
      accessorFn: row => getStateSetupLabel(row),
      id: 'stateSetup',
      header: ({ column }) => <DataTableColumnHeader column={column} title="State setup" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-80 px-4 py-3',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300',
      },
      cell: ({ row }) => (
        <div className="wrap-break-word">
          {getStateSetupLabel(row.original)}
        </div>
      ),
    },
    {
      accessorFn: row => [
        row.notes ?? '',
        getStatusLabel(row),
        getStateSetupLabel(row),
      ].join(' ').trim(),
      id: 'notes',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Notes" />,
      enableHiding: false,
      meta: {
        headerClassName: 'px-4 py-3',
        cellClassName: 'px-4 py-3 break-words text-slate-600 dark:text-slate-300',
      },
      cell: ({ row }) => row.original.notes ?? '—',
    },
    {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      enableHiding: false,
      meta: {
        headerClassName: 'w-28 px-4 py-3 text-right whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-right whitespace-nowrap',
      },
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            aria-label={`Edit residency period starting ${formatShortDate(row.original.startDate)}`}
            onClick={() => handleEditOpen(row.original)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <PencilLine />
          </Button>
          <Button
            aria-label={`Delete residency period starting ${formatShortDate(row.original.startDate)}`}
            disabled={deletingId === row.original.id}
            onClick={() => void handleDelete(row.original.id)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            {deletingId === row.original.id
              ? <LoaderCircle className="animate-spin" />
              : <Trash2 />}
          </Button>
        </div>
      ),
    },
  ], [deletingId, handleDelete])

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
            <Button onClick={handleCreateOpen} type="button" variant="outline">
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
            <DataTable
              columns={columns}
              data={periods}
              emptyMessage="No residency periods yet."
              enablePagination={periods.length > 8}
              filterColumnId="notes"
              filterPlaceholder="Search status, state setup, or notes"
              initialPageSize={8}
              rowClassName={() => 'align-top'}
              tableClassName="min-w-full table-fixed text-sm"
            />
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

      <Dialog
        onOpenChange={(open) => {
          setIsDialogOpen(open)

          if (!open) {
            setEditingPeriod(null)
          }
        }}
        open={isDialogOpen}
      >
        <DialogContent className="w-[min(52rem,calc(100vw-2rem))]">
          <DialogHeader>
            <DialogTitle>{editingPeriod ? 'Edit residency timeline row' : 'Add residency timeline row'}</DialogTitle>
            <DialogDescription>
              Use one row per federal or state status change. State rows also hold the default residence state, optional source-state override, and manual state tax setup for that span.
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
                      <>
                        <div className="grid gap-4 md:grid-cols-2">
                          <form.Field name="stateCode">
                            {field => (
                              <Field>
                                <FieldLabel>Residence state</FieldLabel>
                                <OptionCombobox
                                  onChange={field.handleChange}
                                  options={usStateComboboxOptions}
                                  placeholder="Search a state"
                                  value={field.state.value}
                                />
                                <FieldDescription>
                                  This becomes the default resident state for the covered dates.
                                </FieldDescription>
                              </Field>
                            )}
                          </form.Field>

                          <form.Field name="sourceStateCode">
                            {field => (
                              <Field>
                                <FieldLabel>Source state override</FieldLabel>
                                <OptionCombobox
                                  emptyOptionLabel="Same as residence state"
                                  onChange={field.handleChange}
                                  options={usStateComboboxOptions}
                                  placeholder="Search a state"
                                  value={field.state.value}
                                />
                                <FieldDescription>
                                  Leave empty when wages and other sourced items should default to the same state as residency.
                                </FieldDescription>
                              </Field>
                            )}
                          </form.Field>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <form.Field name="stateTaxTreatment">
                            {field => (
                              <Field>
                                <FieldLabel>State tax treatment</FieldLabel>
                                <Select
                                  onValueChange={value =>
                                    field.handleChange(value as typeof field.state.value)}
                                  value={field.state.value}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Choose the state tax treatment" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {stateTaxTreatmentOptions.map(option => (
                                      <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FieldDescription>
                                  Choose the closest state tax system so the projection can decide which inputs matter for this row.
                                </FieldDescription>
                              </Field>
                            )}
                          </form.Field>

                          <form.Field name="stateStandardDeduction">
                            {field => (
                              <Field>
                                <FieldLabel>State standard deduction</FieldLabel>
                                <Input
                                  inputMode="decimal"
                                  onChange={event => field.handleChange(event.target.value)}
                                  placeholder="0.00"
                                  value={field.state.value}
                                />
                                <FieldDescription>
                                  Enter the deduction you want this row to apply before estimating state liability.
                                </FieldDescription>
                              </Field>
                            )}
                          </form.Field>
                        </div>

                        <form.Subscribe selector={state => state.values.stateTaxTreatment}>
                          {stateTaxTreatment => (
                            <div className="grid gap-4 md:grid-cols-2">
                              {(stateTaxTreatment === 'flat' || stateTaxTreatment === 'custom')
                                ? (
                                    <form.Field name="stateFlatRate">
                                      {field => (
                                        <Field>
                                          <FieldLabel>State tax rate (%)</FieldLabel>
                                          <Input
                                            inputMode="decimal"
                                            onChange={event => field.handleChange(event.target.value)}
                                            placeholder="4.95"
                                            value={field.state.value}
                                          />
                                          <FieldDescription>
                                            Enter the flat or manually chosen rate as a percent.
                                          </FieldDescription>
                                        </Field>
                                      )}
                                    </form.Field>
                                  )
                                : null}

                              {stateTaxTreatment === 'capital-gains-only'
                                ? (
                                    <form.Field name="stateCapitalGainsRate">
                                      {field => (
                                        <Field>
                                          <FieldLabel>Capital gains rate (%)</FieldLabel>
                                          <Input
                                            inputMode="decimal"
                                            onChange={event => field.handleChange(event.target.value)}
                                            placeholder="7.25"
                                            value={field.state.value}
                                          />
                                          <FieldDescription>
                                            Enter the rate that applies only to preferential income for this state row.
                                          </FieldDescription>
                                        </Field>
                                      )}
                                    </form.Field>
                                  )
                                : null}
                            </div>
                          )}
                        </form.Subscribe>
                      </>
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
                        {editingPeriod
                          ? <PencilLine />
                          : <Plus />}
                        {editingPeriod ? 'Save changes' : 'Add timeline row'}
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
