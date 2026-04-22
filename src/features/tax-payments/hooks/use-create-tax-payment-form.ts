import type { TaxPaymentFormValues, TaxPaymentRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useEffect, useState } from 'react'

import { createTaxPaymentFn } from '@/features/tax-payments/server/create-tax-payment.functions'
import { updateTaxPaymentFn } from '@/features/tax-payments/server/update-tax-payment.functions'
import { createTaxPaymentSchema } from '../schemas/tax-payment'

interface UseCreateTaxPaymentFormOptions {
  payment?: TaxPaymentRecord | null
  taxYearId: string
  taxYearNumber: number
  onSaved: (record: TaxPaymentRecord) => void
}

function getDefaultValues(
  taxYearNumber: number,
  payment?: TaxPaymentRecord | null,
) {
  if (payment) {
    return {
      type: payment.type,
      jurisdiction: payment.jurisdiction,
      amount: (payment.amountCents / 100).toFixed(2),
      eventDate: payment.eventDate.toISOString().slice(0, 10),
      stateCode: payment.stateCode ?? '',
      label: payment.label ?? '',
      notes: payment.notes ?? '',
    } satisfies TaxPaymentFormValues
  }

  return {
    type: 'withholding' as TaxPaymentFormValues['type'],
    jurisdiction: 'federal' as TaxPaymentFormValues['jurisdiction'],
    amount: '',
    eventDate: `${taxYearNumber}-01-01`,
    stateCode: '',
    label: '',
    notes: '',
  } satisfies TaxPaymentFormValues
}

export function useCreateTaxPaymentForm({
  payment,
  taxYearId,
  taxYearNumber,
  onSaved,
}: UseCreateTaxPaymentFormOptions) {
  const createTaxPayment = useServerFn(createTaxPaymentFn)
  const updateTaxPayment = useServerFn(updateTaxPaymentFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: getDefaultValues(taxYearNumber, payment),
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createTaxPaymentSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid payment event.',
        )
        return
      }

      try {
        const saved = payment
          ? await updateTaxPayment({
              data: {
                payment: value,
                paymentId: payment.id,
                taxYearId,
              },
            })
          : await createTaxPayment({
              data: {
                taxYearId,
                payment: value,
              },
            })

        onSaved(saved)
        formApi.reset(getDefaultValues(taxYearNumber))
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to save the payment event.',
        )
      }
    },
  })

  useEffect(() => {
    form.reset(getDefaultValues(taxYearNumber, payment))
  }, [form, payment, taxYearNumber])

  return {
    form,
    submissionError,
  }
}
