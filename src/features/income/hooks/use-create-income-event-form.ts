import type { IncomeEventFormValues, IncomeEventRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createIncomeEventFn } from '@/features/income/server/create-income-event.functions'
import { createIncomeEventSchema } from '../schemas/income-event'

interface UseCreateIncomeEventFormOptions {
  taxYearId: string
  taxYearNumber: number
  onCreated: (record: IncomeEventRecord) => void
}

export function useCreateIncomeEventForm({
  taxYearId,
  taxYearNumber,
  onCreated,
}: UseCreateIncomeEventFormOptions) {
  const createIncomeEvent = useServerFn(createIncomeEventFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      category: 'salary' as IncomeEventFormValues['category'],
      amount: '',
      eventDate: `${taxYearNumber}-01-01`,
      sourceState: '',
      description: '',
      notes: '',
    },
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createIncomeEventSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid income event.',
        )
        return
      }

      try {
        const created = await createIncomeEvent({
          data: {
            taxYearId,
            event: value,
          },
        })

        onCreated(created)
        formApi.reset()
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to save the income event.',
        )
      }
    },
  })

  return {
    form,
    submissionError,
  }
}
