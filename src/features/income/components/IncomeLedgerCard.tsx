import type { ColumnDef } from '@tanstack/react-table'
import type { IncomeEventRecord } from '../types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'

import { useServerFn } from '@tanstack/react-start'
import {
  Calculator,
  LoaderCircle,
  PencilLine,
  Plus,
  Trash2,
  WalletCards,
} from 'lucide-react'

import { useCallback, useMemo, useState } from 'react'

import { useCreateIncomeEventForm } from '@/features/income/hooks/use-create-income-event-form'
import {
  deriveCapitalGainsCategory,
  getEmploymentTaxDefaults,
  getIncomeEntryLabel,
  getIncomeEventNetAmountCents,
  incomeEntryTypeOptions,
  resolveIncomeEntrySourceStateOnTypeChange,
} from '@/features/income/schemas/income-event'
import { deleteIncomeEventFn } from '@/features/income/server/delete-income-event.functions'
import { confirmDestructiveAction } from '@/shared/lib/confirm'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { usStateComboboxOptions } from '@/shared/lib/us-state-options'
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
import { Switch } from '@/shared/ui/switch'
import { Textarea } from '@/shared/ui/textarea'

interface IncomeLedgerCardProps {
  taxYearId: string
  taxYearNumber: number
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  incomeEvents: IncomeEventRecord[]
  onCreated: (record: IncomeEventRecord) => void
  onUpdated: (record: IncomeEventRecord) => void
  onDeleted: (recordId: string) => void
}

function formatMoneyInputFromCents(value: number) {
  return (value / 100).toFixed(2)
}

function WithholdingBreakdown({
  event,
}: {
  event: IncomeEventRecord
}) {
  const entries = [
    event.federalWithholdingCents !== undefined && event.federalWithholdingCents > 0
      ? `Fed ${formatCurrencyFromCents(event.federalWithholdingCents)}`
      : undefined,
    event.stateWithholdingCents !== undefined && event.stateWithholdingCents > 0
      ? `State ${formatCurrencyFromCents(event.stateWithholdingCents)}`
      : undefined,
    event.socialSecurityTaxCents !== undefined && event.socialSecurityTaxCents > 0
      ? `SS ${formatCurrencyFromCents(event.socialSecurityTaxCents)}`
      : event.isFicaExempt
        ? 'SS exempt'
        : undefined,
    event.medicareTaxCents !== undefined && event.medicareTaxCents > 0
      ? `Medicare ${formatCurrencyFromCents(event.medicareTaxCents)}`
      : event.isFicaExempt
        ? 'Medicare exempt'
        : undefined,
  ].filter(Boolean)

  if (entries.length === 0) {
    return <span className="text-slate-400 dark:text-slate-500">—</span>
  }

  return (
    <div className="space-y-1">
      {entries.map(entry => (
        <div className="text-xs leading-5 text-slate-600 dark:text-slate-300" key={entry}>
          {entry}
        </div>
      ))}
    </div>
  )
}

export function IncomeLedgerCard({
  taxYearId,
  taxYearNumber,
  profile,
  residencyPeriods,
  incomeEvents,
  onCreated,
  onUpdated,
  onDeleted,
}: IncomeLedgerCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<IncomeEventRecord | null>(null)
  const { form, submissionError } = useCreateIncomeEventForm({
    event: editingEvent,
    profile,
    residencyPeriods,
    taxYearId,
    taxYearNumber,
    onSaved: (record) => {
      if (editingEvent === null) {
        onCreated(record)
      }
      else {
        onUpdated(record)
      }

      setIsDialogOpen(false)
      setEditingEvent(null)
    },
  })
  const deleteIncomeEvent = useServerFn(deleteIncomeEventFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  const handleDelete = useCallback(async (eventId: string) => {
    if (!confirmDestructiveAction('Delete this income entry?')) {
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
  }, [onDeleted, deleteIncomeEvent, taxYearId])

  function handleCreateOpen() {
    setEditingEvent(null)
    setIsDialogOpen(true)
  }

  function handleEditOpen(event: IncomeEventRecord) {
    setEditingEvent(event)
    setIsDialogOpen(true)
  }

  const columns = useMemo<ColumnDef<IncomeEventRecord>[]>(() => [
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
      accessorFn: row => getIncomeEntryLabel(row),
      id: 'entry',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Entry" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-44 px-4 py-3',
        cellClassName: 'px-4 py-3 text-slate-700 dark:text-slate-200',
      },
      cell: ({ row }) => (
        <div className="font-medium text-slate-950 dark:text-slate-50">
          <div>{getIncomeEntryLabel(row.original)}</div>
          {row.original.acquiredDate !== undefined
            ? (
                <div className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Acquired
                  {' '}
                  {formatShortDate(row.original.acquiredDate)}
                </div>
              )
            : null}
        </div>
      ),
    },
    {
      accessorFn: row => getIncomeEventNetAmountCents(row),
      id: 'current',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Current" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3',
        cellClassName: 'px-4 py-3 font-medium text-slate-950 dark:text-slate-50',
      },
      cell: ({ row }) => (
        <>
          {formatCurrencyFromCents(getIncomeEventNetAmountCents(row.original))}
          <div className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Gross
            {' '}
            {formatCurrencyFromCents(row.original.amountCents)}
          </div>
          {row.original.qualifiedDividendAmountCents !== undefined && row.original.qualifiedDividendAmountCents > 0
            ? (
                <div className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Qualified
                  {' '}
                  {formatCurrencyFromCents(row.original.qualifiedDividendAmountCents)}
                </div>
              )
            : null}
        </>
      ),
    },
    {
      id: 'taxes',
      header: 'Taxes',
      enableSorting: false,
      enableHiding: false,
      meta: {
        headerClassName: 'w-44 px-4 py-3',
        cellClassName: 'px-4 py-3 align-top',
      },
      cell: ({ row }) => <WithholdingBreakdown event={row.original} />,
    },
    {
      accessorKey: 'sourceState',
      header: ({ column }) => <DataTableColumnHeader column={column} title="State" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-24 px-4 py-3 whitespace-nowrap',
        cellClassName: 'px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap',
      },
      cell: ({ row }) => row.original.sourceState ?? '—',
    },
    {
      accessorFn: row => [
        row.description ?? '',
        row.notes ?? '',
        row.sourceState ?? '',
        getIncomeEntryLabel(row),
      ].join(' ').trim(),
      id: 'description',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Description" />,
      enableHiding: false,
      meta: {
        headerClassName: 'px-4 py-3',
        cellClassName: 'px-4 py-3',
      },
      cell: ({ row }) => (
        <>
          <div className="min-w-0 wrap-break-word text-slate-700 dark:text-slate-200">
            {row.original.description ?? '—'}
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
            aria-label={`Edit income entry from ${formatShortDate(row.original.eventDate)}`}
            onClick={() => handleEditOpen(row.original)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <PencilLine />
          </Button>
          <Button
            aria-label={`Delete income entry from ${formatShortDate(row.original.eventDate)}`}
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
              Income entries
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Track each income item as a dated row so the return summary can explain how the estimate was built.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {incomeEvents.length}
              {' '}
              entries
            </div>
            <Button onClick={handleCreateOpen} type="button" variant="outline">
              <Plus />
              Add income
            </Button>
          </div>
        </div>
      </div>

      {incomeEvents.length === 0
        ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
              <WalletCards className="size-5 text-slate-400 dark:text-slate-500" />
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                No income entries yet
              </p>
              <p className="mt-1 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                Start with wages, interest, dividends, gains, or other income as it occurred during the year.
              </p>
            </div>
          )
        : (
            <DataTable
              columns={columns}
              data={incomeEvents}
              emptyMessage="No income entries yet."
              enablePagination={incomeEvents.length > 8}
              filterColumnId="description"
              filterPlaceholder="Search income, notes, or source state"
              initialPageSize={8}
              tableClassName="min-w-full table-fixed text-sm"
            />
          )}

      {deletionError !== null
        ? (
            <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <Alert variant="destructive">
                <AlertTitle>Could not delete income entry</AlertTitle>
                <AlertDescription>{deletionError}</AlertDescription>
              </Alert>
            </div>
          )
        : null}

      <Dialog
        onOpenChange={(open) => {
          setIsDialogOpen(open)

          if (!open) {
            setEditingEvent(null)
          }
        }}
        open={isDialogOpen}
      >
        <DialogContent className="w-[min(48rem,calc(100vw-2rem))]">
          <DialogHeader>
            <DialogTitle>{editingEvent ? 'Edit income' : 'Add income'}</DialogTitle>
            <DialogDescription>
              The form adapts by income type. Employment rows can auto-calculate withholding, FICA, and Medicare based on the current tax identity.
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
              <div className="grid gap-4 md:grid-cols-2">
                <form.Field name="entryType">
                  {field => (
                    <Field>
                      <FieldLabel>Income type</FieldLabel>
                      <Select
                        onValueChange={(value) => {
                          const nextEntryType = value as typeof field.state.value
                          const currentSourceState = form.state.values.sourceState

                          field.handleChange(nextEntryType)
                          form.setFieldValue('sourceState', resolveIncomeEntrySourceStateOnTypeChange({
                            currentSourceState,
                            nextEntryType,
                            previousEntryType: field.state.value,
                            residencyPeriods,
                          }))

                          if (
                            nextEntryType === 'interest'
                            && profile?.federalTaxResidence === 'nra'
                          ) {
                            form.setFieldValue('taxExemptInterest', true)
                          }
                        }}
                        value={field.state.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose an income type" />
                        </SelectTrigger>
                        <SelectContent>
                          {incomeEntryTypeOptions.map(option => (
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
                        placeholder="1200.00"
                        value={field.state.value}
                      />
                    </Field>
                  )}
                </form.Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <form.Field name="eventDate">
                  {field => (
                    <Field>
                      <FieldLabel>Date received or sold</FieldLabel>
                      <DatePicker onChange={field.handleChange} value={field.state.value} />
                    </Field>
                  )}
                </form.Field>

                <form.Field name="sourceState">
                  {field => (
                    <Field>
                      <FieldLabel>Source state</FieldLabel>
                      <OptionCombobox
                        emptyOptionLabel="No source state"
                        onChange={field.handleChange}
                        options={usStateComboboxOptions}
                        placeholder="Search state name or code"
                        value={field.state.value}
                      />
                    </Field>
                  )}
                </form.Field>
              </div>

              <form.Subscribe
                selector={state => ({
                  acquiredDate: state.values.acquiredDate,
                  amount: state.values.amount,
                  entryType: state.values.entryType,
                  eventDate: state.values.eventDate,
                  isFicaExempt: state.values.isFicaExempt,
                  overrideCalculatedTaxes: state.values.overrideCalculatedTaxes,
                  qualifiedDividendAmount: state.values.qualifiedDividendAmount,
                  sourceState: state.values.sourceState,
                  taxExemptInterest: state.values.taxExemptInterest,
                })}
              >
                {(values) => {
                  const amountCents = values.amount.trim().length > 0
                    ? Number.parseFloat(values.amount) * 100
                    : 0
                  const employmentDefaults = getEmploymentTaxDefaults({
                    amountCents: Number.isFinite(amountCents) ? Math.round(amountCents) : 0,
                    profile,
                    sourceState: values.sourceState.length > 0 ? values.sourceState : undefined,
                    isFicaExempt: values.isFicaExempt,
                  })
                  const isNraInterest = profile?.federalTaxResidence === 'nra'
                  const capitalGainCategory = values.entryType === 'capital-gains'
                    && values.acquiredDate.length > 0
                    ? deriveCapitalGainsCategory(
                        new Date(`${values.acquiredDate}T12:00:00.000Z`),
                        new Date(`${values.eventDate}T12:00:00.000Z`),
                      )
                    : undefined

                  return (
                    <>
                      {values.entryType === 'employment'
                        ? (
                            <>
                              <Alert className="border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100">
                                <Calculator />
                                <AlertTitle>Automatic payroll defaults</AlertTitle>
                                <AlertDescription>
                                  Federal withholding
                                  {' '}
                                  {formatCurrencyFromCents(employmentDefaults.federalWithholdingCents)}
                                  , state withholding
                                  {' '}
                                  {formatCurrencyFromCents(employmentDefaults.stateWithholdingCents)}
                                  , Social Security
                                  {' '}
                                  {formatCurrencyFromCents(employmentDefaults.socialSecurityTaxCents)}
                                  , Medicare
                                  {' '}
                                  {formatCurrencyFromCents(employmentDefaults.medicareTaxCents)}
                                  .
                                </AlertDescription>
                              </Alert>

                              <div className="grid gap-4 md:grid-cols-2">
                                <form.Field name="isFicaExempt">
                                  {field => (
                                    <Field>
                                      <FieldLabel>FICA exemption</FieldLabel>
                                      <div className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                                        <div className="pt-0.5">
                                          <Switch
                                            checked={field.state.value}
                                            onCheckedChange={field.handleChange}
                                          />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                            {field.state.value ? 'Exempt from Social Security and Medicare' : 'Social Security and Medicare apply'}
                                          </div>
                                          <FieldDescription className="mt-1 max-w-none text-balance">
                                            Defaults on automatically when the taxpayer is marked as a student, but can still be overridden per income entry.
                                          </FieldDescription>
                                        </div>
                                      </div>
                                    </Field>
                                  )}
                                </form.Field>

                                <form.Field name="overrideCalculatedTaxes">
                                  {field => (
                                    <Field>
                                      <FieldLabel>Tax override</FieldLabel>
                                      <div className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                                        <div className="pt-0.5">
                                          <Switch
                                            checked={field.state.value}
                                            onCheckedChange={(nextValue) => {
                                              field.handleChange(nextValue)

                                              if (nextValue) {
                                                form.setFieldValue('federalWithholding', formatMoneyInputFromCents(employmentDefaults.federalWithholdingCents))
                                                form.setFieldValue('stateWithholding', formatMoneyInputFromCents(employmentDefaults.stateWithholdingCents))
                                                form.setFieldValue('socialSecurityTax', formatMoneyInputFromCents(employmentDefaults.socialSecurityTaxCents))
                                                form.setFieldValue('medicareTax', formatMoneyInputFromCents(employmentDefaults.medicareTaxCents))
                                              }
                                            }}
                                          />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                            {field.state.value ? 'Manual payroll values enabled' : 'Use calculated payroll values'}
                                          </div>
                                          <FieldDescription className="mt-1 max-w-none text-balance">
                                            Turn this on only when the paystub differs from the default estimate.
                                          </FieldDescription>
                                        </div>
                                      </div>
                                    </Field>
                                  )}
                                </form.Field>
                              </div>

                              {values.overrideCalculatedTaxes
                                ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                      <form.Field name="federalWithholding">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Federal withholding</FieldLabel>
                                            <Input
                                              inputMode="decimal"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder={formatMoneyInputFromCents(employmentDefaults.federalWithholdingCents)}
                                              value={field.state.value}
                                            />
                                          </Field>
                                        )}
                                      </form.Field>

                                      <form.Field name="stateWithholding">
                                        {field => (
                                          <Field>
                                            <FieldLabel>State withholding</FieldLabel>
                                            <Input
                                              inputMode="decimal"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder={formatMoneyInputFromCents(employmentDefaults.stateWithholdingCents)}
                                              value={field.state.value}
                                            />
                                          </Field>
                                        )}
                                      </form.Field>

                                      <form.Field name="socialSecurityTax">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Social Security</FieldLabel>
                                            <Input
                                              inputMode="decimal"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder={formatMoneyInputFromCents(employmentDefaults.socialSecurityTaxCents)}
                                              value={field.state.value}
                                            />
                                          </Field>
                                        )}
                                      </form.Field>

                                      <form.Field name="medicareTax">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Medicare</FieldLabel>
                                            <Input
                                              inputMode="decimal"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder={formatMoneyInputFromCents(employmentDefaults.medicareTaxCents)}
                                              value={field.state.value}
                                            />
                                          </Field>
                                        )}
                                      </form.Field>
                                    </div>
                                  )
                                : null}
                            </>
                          )
                        : null}

                      {values.entryType === 'interest'
                        ? (
                            <form.Field name="taxExemptInterest">
                              {field => (
                                <Field>
                                  <FieldLabel>Tax treatment</FieldLabel>
                                  <div className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                                    <div className="pt-0.5">
                                      <Switch
                                        checked={field.state.value}
                                        disabled={isNraInterest}
                                        onCheckedChange={field.handleChange}
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                        {field.state.value ? 'Tax-exempt interest' : 'Taxable interest'}
                                      </div>
                                      <FieldDescription className="mt-1 max-w-none">
                                        {isNraInterest
                                          ? 'Interest stays tax-exempt for the current NRA identity.'
                                          : 'Turn this on only for municipal or otherwise exempt interest.'}
                                      </FieldDescription>
                                    </div>
                                  </div>
                                </Field>
                              )}
                            </form.Field>
                          )
                        : null}

                      {values.entryType === 'dividends'
                        ? (
                            <form.Field name="qualifiedDividendAmount">
                              {field => (
                                <Field>
                                  <FieldLabel>Qualified dividend portion</FieldLabel>
                                  <Input
                                    inputMode="decimal"
                                    onChange={event => field.handleChange(event.target.value)}
                                    placeholder="Leave blank if none of this dividend is qualified"
                                    value={field.state.value}
                                  />
                                  <FieldDescription>
                                    Enter only the qualified portion if the statement splits ordinary and qualified dividends.
                                  </FieldDescription>
                                </Field>
                              )}
                            </form.Field>
                          )
                        : null}

                      {values.entryType === 'capital-gains'
                        ? (
                            <>
                              <form.Field name="acquiredDate">
                                {field => (
                                  <Field>
                                    <FieldLabel>Acquisition date</FieldLabel>
                                    <DatePicker onChange={field.handleChange} value={field.state.value} />
                                  </Field>
                                )}
                              </form.Field>

                              <Alert className="border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100">
                                <AlertTitle>Holding period</AlertTitle>
                                <AlertDescription>
                                  {capitalGainCategory === 'long-term-capital-gains'
                                    ? 'This sale is currently classified as long-term.'
                                    : 'This sale is currently classified as short-term.'}
                                </AlertDescription>
                              </Alert>
                            </>
                          )
                        : null}
                    </>
                  )
                }}
              </form.Subscribe>

              <form.Field name="description">
                {field => (
                  <Field>
                    <FieldLabel>Description</FieldLabel>
                    <Input
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Employer, bank, brokerage, or short note"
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
                      placeholder="Optional context or source detail"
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
                    <AlertTitle>Could not save the income entry</AlertTitle>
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
                        {editingEvent
                          ? <PencilLine />
                          : <Plus />}
                        {editingEvent ? 'Save changes' : 'Add income'}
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
