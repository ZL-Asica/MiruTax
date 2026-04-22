import type { TaxPaymentRecord } from '../types'

import { Landmark, LoaderCircle, Plus } from 'lucide-react'

import { useCreateTaxPaymentForm } from '@/features/tax-payments/hooks/use-create-tax-payment-form'
import {
  taxPaymentJurisdictionOptions,
  taxPaymentTypeOptions,
} from '@/features/tax-payments/schemas/tax-payment'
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

interface TaxPaymentsCardProps {
  taxYearId: string
  taxYearNumber: number
  taxPayments: TaxPaymentRecord[]
  onCreated: (record: TaxPaymentRecord) => void
}

export function TaxPaymentsCard({
  taxYearId,
  taxYearNumber,
  taxPayments,
  onCreated,
}: TaxPaymentsCardProps) {
  const { form, submissionError } = useCreateTaxPaymentForm({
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
              Taxes paid
            </Badge>
            <CardTitle>Track withholding and estimates</CardTitle>
          </div>
          <Badge className="rounded-full" variant="outline">
            {taxPayments.length}
            {' '}
            payments
          </Badge>
        </div>
        <CardDescription>
          Add payroll withholding and manual estimated payments with the
          jurisdiction they belong to.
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
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="payment-notes">Notes</FieldLabel>
                  <Input
                    id="payment-notes"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Optional context for the payment"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {submissionError !== null
            ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not save payment event</AlertTitle>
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
                        Saving payment...
                      </>
                    )
                  : (
                      <>
                        <Plus data-icon="inline-start" />
                        Add tax payment
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>
        </form>

        {taxPayments.length === 0
          ? (
              <Alert>
                <Landmark />
                <AlertTitle>No tax payments yet</AlertTitle>
                <AlertDescription>
                  Add federal or state withholding and estimated payments as soon
                  as they happen.
                </AlertDescription>
              </Alert>
            )
          : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Jurisdiction</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Label</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxPayments.map(payment => (
                      <tr className="border-t border-slate-200" key={payment.id}>
                        <td className="px-4 py-3">{formatShortDate(payment.eventDate)}</td>
                        <td className="px-4 py-3 capitalize">
                          {payment.type.replaceAll('-', ' ')}
                        </td>
                        <td className="px-4 py-3">
                          {payment.jurisdiction === 'state'
                            ? payment.stateCode
                            : 'Federal'}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {formatCurrencyFromCents(payment.amountCents)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {payment.label ?? payment.notes ?? '—'}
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
