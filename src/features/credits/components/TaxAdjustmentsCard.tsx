import type { ColumnDef } from '@tanstack/react-table'
import type { TaxAdjustmentFormValues, TaxAdjustmentRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import {
  LoaderCircle,
  PencilLine,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'

import { useCallback, useMemo, useState } from 'react'

import { useCreateTaxAdjustmentForm } from '@/features/credits/hooks/use-create-tax-adjustment-form'
import {
  taxAdjustmentKindOptions,
  taxAdjustmentStateScopeOptions,
} from '@/features/credits/schemas/tax-adjustment'
import { deleteTaxAdjustmentFn } from '@/features/credits/server/delete-tax-adjustment.functions'
import { confirmDestructiveAction } from '@/shared/lib/confirm'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { getStateLabel, usStateComboboxOptions } from '@/shared/lib/us-state-options'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { DataTable, DataTableColumnHeader } from '@/shared/ui/data-table'
import { DatePicker } from '@/shared/ui/date-picker'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { OptionCombobox } from '@/shared/ui/option-combobox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'
import { Textarea } from '@/shared/ui/textarea'

interface TaxAdjustmentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxAdjustments: TaxAdjustmentRecord[]
  onCreated: (record: TaxAdjustmentRecord) => void
  onUpdated: (record: TaxAdjustmentRecord) => void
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
  onUpdated,
  onDeleted,
  title = 'Capture deductions, credits, and overrides',
  description = 'Keep adjustments close to the return so the estimate stays explainable and auditable.',
  submitLabel = 'Add adjustment',
  emptyTitle = 'No adjustment entries yet',
  emptyDescription = 'Add deductions, credits, or overrides that should affect the estimate.',
  defaultKind = 'credit',
  allowedKinds,
}: TaxAdjustmentsCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAdjustment, setEditingAdjustment] = useState<TaxAdjustmentRecord | null>(null)
  const { form, submissionError } = useCreateTaxAdjustmentForm({
    adjustment: editingAdjustment,
    defaultKind,
    taxYearId,
    taxYearNumber,
    onSaved: (record) => {
      if (editingAdjustment === null) {
        onCreated(record)
      }
      else {
        onUpdated(record)
      }

      setIsDialogOpen(false)
      setEditingAdjustment(null)
    },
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

  function getAdjustmentScopeLabel(adjustment: TaxAdjustmentRecord) {
    const parts = adjustment.appliesToFederal ? ['Federal'] : []

    switch (adjustment.stateScope) {
      case 'none':
        break
      case 'residency-state-at-date':
        parts.push('Residence state on date')
        break
      case 'all-residency-states':
        parts.push('All states on timeline')
        break
      case 'specific-state':
        parts.push(getStateLabel(adjustment.stateCode) ?? adjustment.stateCode ?? 'Specific state')
        break
    }

    return parts.join(' • ') || 'Not applied'
  }

  const handleDelete = useCallback(async (adjustmentId: string) => {
    if (!confirmDestructiveAction('Delete this tax adjustment entry?')) {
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
  }, [deleteTaxAdjustment, onDeleted, taxYearId])

  function handleCreateOpen() {
    setEditingAdjustment(null)
    setIsDialogOpen(true)
  }

  function handleEditOpen(adjustment: TaxAdjustmentRecord) {
    setEditingAdjustment(adjustment)
    setIsDialogOpen(true)
  }

  const columns = useMemo<ColumnDef<TaxAdjustmentRecord>[]>(() => [
    {
      accessorKey: 'eventDate',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap',
      },
      cell: ({ row }) => formatShortDate(row.original.eventDate),
    },
    {
      accessorKey: 'kind',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Kind" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3',
        cellClassName: 'px-4 py-3 capitalize text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => row.original.kind.replaceAll('-', ' '),
    },
    {
      accessorKey: 'amountCents',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 font-medium text-slate-950 dark:text-slate-50 whitespace-nowrap',
      },
      cell: ({ row }) => formatCurrencyFromCents(row.original.amountCents),
    },
    {
      accessorFn: row => getAdjustmentScopeLabel(row),
      id: 'appliesTo',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Applies to" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-52 px-4 py-3',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300',
      },
      cell: ({ row }) => (
        <div className="wrap-break-word">
          {getAdjustmentScopeLabel(row.original)}
        </div>
      ),
    },
    {
      accessorFn: row => [
        row.label,
        row.notes ?? '',
        row.kind,
        getAdjustmentScopeLabel(row),
      ].join(' ').trim(),
      id: 'label',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Label" />,
      enableHiding: false,
      meta: {
        headerClassName: 'px-4 py-3',
        cellClassName: 'px-4 py-3',
      },
      cell: ({ row }) => (
        <>
          <div className="min-w-0 wrap-break-word text-slate-700 dark:text-slate-200">
            {row.original.label}
          </div>
          {row.original.notes !== undefined && row.original.notes.length > 0
            ? (
                <div className="mt-1 wrap-break-word text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {row.original.notes}
                </div>
              )
            : null}
        </>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      enableHiding: false,
      meta: {
        headerClassName: 'w-20 px-4 py-3 text-right whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-right whitespace-nowrap',
      },
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            aria-label={`Edit adjustment ${row.original.label}`}
            onClick={() => handleEditOpen(row.original)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <PencilLine />
          </Button>
          <Button
            aria-label={`Delete adjustment ${row.original.label}`}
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
              {title}
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {filteredAdjustments.length}
              {' '}
              entries
            </div>
            <Button onClick={handleCreateOpen} type="button" variant="outline">
              <Plus />
              {submitLabel}
            </Button>
          </div>
        </div>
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
            <DataTable
              columns={columns}
              data={filteredAdjustments}
              emptyMessage="No adjustment entries yet."
              enablePagination={filteredAdjustments.length > 8}
              filterColumnId="label"
              filterPlaceholder="Search labels, notes, or scope"
              initialPageSize={8}
              rowClassName={() => 'align-top'}
              tableClassName="min-w-full table-fixed text-sm"
            />
          )}

      {deletionError !== null
        ? (
            <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <Alert variant="destructive">
                <AlertTitle>Could not delete adjustment</AlertTitle>
                <AlertDescription>{deletionError}</AlertDescription>
              </Alert>
            </div>
          )
        : null}

      <Dialog
        onOpenChange={(open) => {
          setIsDialogOpen(open)

          if (!open) {
            setEditingAdjustment(null)
          }
        }}
        open={isDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAdjustment ? 'Edit entry' : submitLabel}</DialogTitle>
            <DialogDescription>
              Use concise labels and keep notes short so the entry list stays readable.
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
              {shouldShowKindField
                ? (
                    <form.Field name="kind">
                      {field => (
                        <Field>
                          <FieldLabel>Kind</FieldLabel>
                          <Select
                            onValueChange={value =>
                              field.handleChange(value as TaxAdjustmentRecord['kind'])}
                            value={field.state.value}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Choose an entry type" />
                            </SelectTrigger>
                            <SelectContent>
                              {kindOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </Field>
                      )}
                    </form.Field>
                  )
                : null}

              <form.Field name="amount">
                {field => (
                  <Field>
                    <FieldLabel>Amount</FieldLabel>
                    <Input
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
                    <FieldLabel>Effective date</FieldLabel>
                    <DatePicker
                      onChange={field.handleChange}
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="label">
                {field => (
                  <Field>
                    <FieldLabel>Label</FieldLabel>
                    <Input
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Saver's credit, HSA deduction, manual correction"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <div className="grid gap-4 md:grid-cols-2">
                <form.Field name="appliesToFederal">
                  {field => (
                    <Field>
                      <FieldLabel>Federal return</FieldLabel>
                      <div className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                        <div className="pt-0.5">
                          <Switch
                            checked={field.state.value}
                            onCheckedChange={field.handleChange}
                          />
                        </div>
                        <div className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-200">
                          {field.state.value
                            ? 'Apply this entry to the federal estimate.'
                            : 'Do not apply this entry to the federal estimate.'}
                        </div>
                      </div>
                    </Field>
                  )}
                </form.Field>

                <form.Field name="stateScope">
                  {field => (
                    <Field>
                      <FieldLabel>State return</FieldLabel>
                      <Select
                        onValueChange={value =>
                          field.handleChange(value as TaxAdjustmentFormValues['stateScope'])}
                        value={field.state.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose how this applies to state returns" />
                        </SelectTrigger>
                        <SelectContent>
                          {taxAdjustmentStateScopeOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                </form.Field>
              </div>

              <form.Subscribe selector={state => state.values.stateScope}>
                {stateScope => stateScope === 'specific-state'
                  ? (
                      <form.Field name="stateCode">
                        {field => (
                          <Field>
                            <FieldLabel>Specific state</FieldLabel>
                            <OptionCombobox
                              onChange={field.handleChange}
                              options={usStateComboboxOptions}
                              placeholder="Search state name or code"
                              value={field.state.value}
                            />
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
                      placeholder="Optional context for why this entry changes the return."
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
                    <AlertTitle>Could not save the entry</AlertTitle>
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
                        {editingAdjustment
                          ? <PencilLine />
                          : <Plus />}
                        {editingAdjustment ? 'Save changes' : submitLabel}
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
