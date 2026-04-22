import type { TaxPaymentRecord } from '../types'

import { useServerFn } from '@tanstack/react-start'
import { Landmark, LoaderCircle, Plus, Trash2 } from 'lucide-react'

import { useState } from 'react'

import { useCreateTaxPaymentForm } from '@/features/tax-payments/hooks/use-create-tax-payment-form'
import {
  taxPaymentJurisdictionOptions,
  taxPaymentTypeOptions,
} from '@/features/tax-payments/schemas/tax-payment'
import { deleteTaxPaymentFn } from '@/features/tax-payments/server/delete-tax-payment.functions'
import { formatCurrencyFromCents, formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface TaxPaymentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxPayments: TaxPaymentRecord[]
  onCreated: (record: TaxPaymentRecord) => void
  onDeleted: (recordId: string) => void
}

export function TaxPaymentsCard({
  taxYearId,
  taxYearNumber,
  taxPayments,
  onCreated,
  onDeleted,
}: TaxPaymentsCardProps) {
  const { form, submissionError } = useCreateTaxPaymentForm({
    taxYearId,
    taxYearNumber,
    onCreated,
  })
  const deleteTaxPayment = useServerFn(deleteTaxPaymentFn)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  async function handleDelete(paymentId: string) {
    if (!window.confirm('Delete this tax payment entry?')) {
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
  }

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Tax payments
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep withholding and estimated payment rows next to the return so
              owed versus refund stays traceable.
            </p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {taxPayments.length}
            {' '}
            payments
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1.35fr)_23rem]">
        <div className="min-w-0 border-b border-slate-200 xl:border-r xl:border-b-0 dark:border-slate-800">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Existing payment rows
            </p>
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
                <div className="overflow-x-auto">
                  <table className="min-w-full table-fixed text-sm">
                    <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <tr>
                        <th className="w-28 px-4 py-3 font-medium">Date</th>
                        <th className="w-36 px-4 py-3 font-medium">Type</th>
                        <th className="w-28 px-4 py-3 font-medium">Scope</th>
                        <th className="w-32 px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Label</th>
                        <th className="w-20 px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {taxPayments.map(payment => (
                        <tr className="border-t border-slate-200 align-top dark:border-slate-800" key={payment.id}>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {formatShortDate(payment.eventDate)}
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-200">
                            {payment.type.replaceAll('-', ' ')}
                          </td>
                          <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                            {payment.jurisdiction === 'state'
                              ? `${payment.stateCode ?? 'State'}`
                              : 'Federal'}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-950 dark:text-slate-50">
                            {formatCurrencyFromCents(payment.amountCents)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="min-w-0 break-words text-slate-700 dark:text-slate-200">
                              {payment.label ?? '—'}
                            </div>
                            {payment.notes
                              ? (
                                  <div className="mt-1 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {payment.notes}
                                  </div>
                                )
                              : null}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              aria-label={`Delete tax payment from ${formatShortDate(payment.eventDate)}`}
                              disabled={deletingId === payment.id}
                              onClick={() => void handleDelete(payment.id)}
                              size="icon-sm"
                              type="button"
                              variant="ghost"
                            >
                              {deletingId === payment.id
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
              Add payment
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Use short labels so the payment register stays readable across narrower screens.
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
              <form.Field name="type">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="payment-type">Type</FieldLabel>
                    <Select
                      id="payment-type"
                      onChange={event => field.handleChange(event.target.value as TaxPaymentRecord['type'])}
                      value={field.state.value}
                    >
                      {taxPaymentTypeOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Field name="jurisdiction">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="payment-jurisdiction">Jurisdiction</FieldLabel>
                    <Select
                      id="payment-jurisdiction"
                      onChange={event => field.handleChange(event.target.value as TaxPaymentRecord['jurisdiction'])}
                      value={field.state.value}
                    >
                      {taxPaymentJurisdictionOptions.map(option => (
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
                    <FieldLabel htmlFor="payment-amount">Amount</FieldLabel>
                    <Input
                      id="payment-amount"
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
                    <FieldLabel htmlFor="payment-date">Date</FieldLabel>
                    <Input
                      id="payment-date"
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
                            <FieldLabel htmlFor="payment-state-code">State</FieldLabel>
                            <Input
                              id="payment-state-code"
                              maxLength={2}
                              onChange={event => field.handleChange(event.target.value)}
                              placeholder="IL"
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
                    <FieldLabel htmlFor="payment-label">Label</FieldLabel>
                    <Input
                      id="payment-label"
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
                    <FieldLabel htmlFor="payment-notes">Notes</FieldLabel>
                    <Input
                      id="payment-notes"
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="Optional context for this payment"
                      value={field.state.value}
                    />
                  </Field>
                )}
              </form.Field>
            </FieldGroup>

            {submissionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not save this payment</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            {deletionError !== null
              ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not delete this payment</AlertTitle>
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
                          Add payment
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
