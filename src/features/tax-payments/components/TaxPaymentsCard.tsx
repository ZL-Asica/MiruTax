import type { ColumnDef } from '@tanstack/react-table'
import type { TaxPaymentRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import {
  Landmark,
  LoaderCircle,
  PencilLine,
  Plus,
  Trash2,
} from 'lucide-react'

import { useCallback, useMemo, useState } from 'react'

import { useCreateTaxPaymentForm } from '@/features/tax-payments/hooks/use-create-tax-payment-form'
import {
  taxPaymentJurisdictionOptions,
  taxPaymentTypeOptions,
} from '@/features/tax-payments/schemas/tax-payment'
import { deleteTaxPaymentFn } from '@/features/tax-payments/server/delete-tax-payment.functions'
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
import { Textarea } from '@/shared/ui/textarea'

interface TaxPaymentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxPayments: TaxPaymentRecord[]
  onCreated: (record: TaxPaymentRecord) => void
  onUpdated: (record: TaxPaymentRecord) => void
  onDeleted: (recordId: string) => void
}

export function TaxPaymentsCard({
  taxYearId,
  taxYearNumber,
  taxPayments,
  onCreated,
  onUpdated,
  onDeleted,
}: TaxPaymentsCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<TaxPaymentRecord | null>(null)
  const { form, submissionError } = useCreateTaxPaymentForm({
    payment: editingPayment,
    taxYearId,
    taxYearNumber,
    onSaved: (record) => {
      if (editingPayment === null) {
        onCreated(record)
      }
      else {
        onUpdated(record)
      }

      setIsDialogOpen(false)
      setEditingPayment(null)
    },
  })
  const deleteTaxPayment = useServerFn(deleteTaxPaymentFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  const handleDelete = useCallback(async (paymentId: string) => {
    if (!confirmDestructiveAction('Delete this tax payment entry?')) {
      return
    }

    setDeletionError(null)
    setDeletingId(paymentId)

    try {
      await deleteTaxPayment({
        data: {
          taxYearId,
          paymentId,
        },
      })
      onDeleted(paymentId)
    }
    catch (caughtError) {
      setDeletionError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to delete this payment entry.',
      )
    }
    finally {
      setDeletingId(null)
    }
  }, [onDeleted, deleteTaxPayment, taxYearId])

  function handleCreateOpen() {
    setEditingPayment(null)
    setIsDialogOpen(true)
  }

  function handleEditOpen(payment: TaxPaymentRecord) {
    setEditingPayment(payment)
    setIsDialogOpen(true)
  }

  const columns = useMemo<ColumnDef<TaxPaymentRecord>[]>(() => [
    {
      accessorKey: 'eventDate',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-28 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap',
      },
      cell: ({ row }) => formatShortDate(row.original.eventDate),
    },
    {
      accessorKey: 'type',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Type" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-36 px-4 py-3',
        cellClassName: 'px-4 py-3 capitalize text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => row.original.type.replaceAll('-', ' '),
    },
    {
      accessorFn: row => row.jurisdiction === 'state'
        ? (getStateLabel(row.stateCode) ?? row.stateCode ?? 'State')
        : 'Federal',
      id: 'scope',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Scope" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-28 px-4 py-3',
        cellClassName: 'px-4 py-3 text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => row.original.jurisdiction === 'state'
        ? (getStateLabel(row.original.stateCode) ?? row.original.stateCode ?? 'State')
        : 'Federal',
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
      accessorFn: row => [
        row.label ?? '',
        row.notes ?? '',
        row.type,
        row.jurisdiction === 'state'
          ? (getStateLabel(row.stateCode) ?? row.stateCode ?? '')
          : 'Federal',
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
            {row.original.label ?? '—'}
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
            aria-label={`Edit tax payment from ${formatShortDate(row.original.eventDate)}`}
            onClick={() => handleEditOpen(row.original)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <PencilLine />
          </Button>
          <Button
            aria-label={`Delete tax payment from ${formatShortDate(row.original.eventDate)}`}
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
              Tax payments
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep withholding and estimated payment rows next to the return so owed versus refund stays traceable.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {taxPayments.length}
              {' '}
              payments
            </div>
            <Button onClick={handleCreateOpen} type="button" variant="outline">
              <Plus />
              Add payment
            </Button>
          </div>
        </div>
      </div>

      {taxPayments.length === 0
        ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
              <Landmark className="size-5 text-slate-400 dark:text-slate-500" />
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                No tax payments yet
              </p>
              <p className="mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                Add withholding and estimated payments as soon as they occur.
              </p>
            </div>
          )
        : (
            <DataTable
              columns={columns}
              data={taxPayments}
              emptyMessage="No tax payments yet."
              enablePagination={taxPayments.length > 8}
              filterColumnId="label"
              filterPlaceholder="Search payment label, type, or scope"
              initialPageSize={8}
              rowClassName={() => 'align-top'}
              tableClassName="min-w-full table-fixed text-sm"
            />
          )}

      {deletionError !== null
        ? (
            <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <Alert variant="destructive">
                <AlertTitle>Could not delete payment</AlertTitle>
                <AlertDescription>{deletionError}</AlertDescription>
              </Alert>
            </div>
          )
        : null}

      <Dialog
        onOpenChange={(open) => {
          setIsDialogOpen(open)

          if (!open) {
            setEditingPayment(null)
          }
        }}
        open={isDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPayment ? 'Edit tax payment' : 'Add tax payment'}</DialogTitle>
            <DialogDescription>
              Use short labels so the payment register stays readable across narrower screens.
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
              <form.Field name="type">
                {field => (
                  <Field>
                    <FieldLabel>Type</FieldLabel>
                    <Select
                      onValueChange={value =>
                        field.handleChange(value as TaxPaymentRecord['type'])}
                      value={field.state.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a payment type" />
                      </SelectTrigger>
                      <SelectContent>
                        {taxPaymentTypeOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Field name="jurisdiction">
                {field => (
                  <Field>
                    <FieldLabel>Jurisdiction</FieldLabel>
                    <Select
                      onValueChange={value =>
                        field.handleChange(value as TaxPaymentRecord['jurisdiction'])}
                      value={field.state.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a jurisdiction" />
                      </SelectTrigger>
                      <SelectContent>
                        {taxPaymentJurisdictionOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Field name="amount">
                {field => (
                  <Field>
                    <FieldLabel>Amount</FieldLabel>
                    <Input
                      inputMode="decimal"
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="450.00"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="eventDate">
                {field => (
                  <Field>
                    <FieldLabel>Date</FieldLabel>
                    <DatePicker onChange={field.handleChange} value={field.state.value} />
                  </Field>
                )}
              </form.Field>

              <form.Subscribe selector={state => state.values.jurisdiction}>
                {jurisdiction => jurisdiction === 'state'
                  ? (
                      <form.Field name="stateCode">
                        {field => (
                          <Field>
                            <FieldLabel>State</FieldLabel>
                            <OptionCombobox
                              onChange={field.handleChange}
                              options={usStateComboboxOptions}
                              placeholder="Search a state"
                              value={field.state.value}
                            />
                          </Field>
                        )}
                      </form.Field>
                    )
                  : null}
              </form.Subscribe>

              <form.Field name="label">
                {field => (
                  <Field>
                    <FieldLabel>Label</FieldLabel>
                    <Input
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Paystub, 1040-ES Q1, state voucher"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="notes">
                {field => (
                  <Field>
                    <FieldLabel>Notes</FieldLabel>
                    <Textarea
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Optional sourcing or reconciliation note."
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
                    <AlertTitle>Could not save the payment</AlertTitle>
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
                        {editingPayment
                          ? <PencilLine />
                          : <Plus />}
                        {editingPayment ? 'Save changes' : 'Add payment'}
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
