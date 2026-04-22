import type { TaxYearRecord } from '../types'
import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createTaxYearSchema } from '@/features/tax-years/schemas/tax-year'
import { createTaxYearFn } from '../server/create-tax-year.functions'

const defaultYearValue = String(new Date().getFullYear())

interface UseCreateTaxYearFormOptions {
  onCreated: (record: TaxYearRecord) => void
}

export function useCreateTaxYearForm({
  onCreated,
}: UseCreateTaxYearFormOptions) {
  const createTaxYear = useServerFn(createTaxYearFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      year: defaultYearValue,
      label: '',
    },
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createTaxYearSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid tax year.',
        )
        return
      }

      try {
        const created = await createTaxYear({ data: parsed.data })
        onCreated(created)
        formApi.reset({
          year: defaultYearValue,
          label: '',
        })
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to create that tax year.',
        )
      }
    },
  })

  return {
    form,
    submissionError,
  }
}
