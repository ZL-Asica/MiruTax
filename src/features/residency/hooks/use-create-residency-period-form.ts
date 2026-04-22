import type { ResidencyPeriodFormValues, ResidencyPeriodRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createResidencyPeriodFn } from '@/features/residency/server/create-residency-period.functions'
import { createResidencyPeriodSchema } from '../schemas/residency-period'

interface UseCreateResidencyPeriodFormOptions {
  taxYearId: string
  taxYearNumber: number
  onCreated: (record: ResidencyPeriodRecord) => void
}

export function useCreateResidencyPeriodForm({
  taxYearId,
  taxYearNumber,
  onCreated,
}: UseCreateResidencyPeriodFormOptions) {
  const createResidencyPeriod = useServerFn(createResidencyPeriodFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      jurisdiction: 'federal' as ResidencyPeriodFormValues['jurisdiction'],
      status: '',
      stateCode: '',
      startDate: `${taxYearNumber}-01-01`,
      endDate: `${taxYearNumber}-12-31`,
      notes: '',
    },
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createResidencyPeriodSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid residency period.',
        )
        return
      }

      try {
        const created = await createResidencyPeriod({
          data: {
            taxYearId,
            period: value,
          },
        })

        onCreated(created)
        formApi.reset()
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to save the residency period.',
        )
      }
    },
  })

  return {
    form,
    submissionError,
  }
}
