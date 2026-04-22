import type { TaxPaymentFormValues, TaxPaymentRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createTaxPaymentFn } from '@/features/tax-payments/server/create-tax-payment.functions'
import { createTaxPaymentSchema } from '../schemas/tax-payment'

interface UseCreateTaxPaymentFormOptions {
  taxYearId: string
  taxYearNumber: number
  onCreated: (record: TaxPaymentRecord) => void
}

export function useCreateTaxPaymentForm({
  taxYearId,
  taxYearNumber,
  onCreated,
}: UseCreateTaxPaymentFormOptions) {
  const createTaxPayment = useServerFn(createTaxPaymentFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      type: 'withholding' as TaxPaymentFormValues['type'],
      jurisdiction: 'federal' as TaxPaymentFormValues['jurisdiction'],
      amount: '',
      eventDate: `${taxYearNumber}-01-01`,
      stateCode: '',
      label: '',
      notes: '',
    },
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
        const created = await createTaxPayment({
          data: {
            taxYearId,
            payment: value,
          },
        })

        onCreated(created)
        formApi.reset()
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

  return {
    form,
    submissionError,
  }
}
