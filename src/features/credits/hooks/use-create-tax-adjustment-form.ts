import type { TaxAdjustmentFormValues, TaxAdjustmentRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createTaxAdjustmentFn } from '@/features/credits/server/create-tax-adjustment.functions'
import { createTaxAdjustmentSchema } from '../schemas/tax-adjustment'

interface UseCreateTaxAdjustmentFormOptions {
  defaultKind?: TaxAdjustmentFormValues['kind']
  taxYearId: string
  taxYearNumber: number
  onCreated: (record: TaxAdjustmentRecord) => void
}

export function useCreateTaxAdjustmentForm({
  defaultKind = 'credit',
  taxYearId,
  taxYearNumber,
  onCreated,
}: UseCreateTaxAdjustmentFormOptions) {
  const createTaxAdjustment = useServerFn(createTaxAdjustmentFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      kind: defaultKind,
      amount: '',
      eventDate: `${taxYearNumber}-01-01`,
      label: '',
      notes: '',
    },
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createTaxAdjustmentSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid credit or adjustment.',
        )
        return
      }

      try {
        const created = await createTaxAdjustment({
          data: {
            taxYearId,
            adjustment: value,
          },
        })

        onCreated(created)
        formApi.reset({
          kind: defaultKind,
          amount: '',
          eventDate: `${taxYearNumber}-01-01`,
          label: '',
          notes: '',
        })
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to save the credit or adjustment.',
        )
      }
    },
  })

  return {
    form,
    submissionError,
  }
}
