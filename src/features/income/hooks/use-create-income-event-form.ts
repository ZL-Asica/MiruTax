import type { IncomeEventRecord } from '../types'
import type { TaxProfileRecord } from '@/features/profile/types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { createIncomeEventFn } from '@/features/income/server/create-income-event.functions'
import {
  buildCreateIncomeEventInput,
  getIncomeEntryDefaultValues,
  incomeEntryFormSchema,
} from '../schemas/income-event'

interface UseCreateIncomeEventFormOptions {
  profile: TaxProfileRecord | null | undefined
  taxYearId: string
  taxYearNumber: number
  onCreated: (record: IncomeEventRecord) => void
}

export function useCreateIncomeEventForm({
  profile,
  taxYearId,
  taxYearNumber,
  onCreated,
}: UseCreateIncomeEventFormOptions) {
  const createIncomeEvent = useServerFn(createIncomeEventFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: getIncomeEntryDefaultValues({
      profile,
      taxYearNumber,
    }),
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = incomeEntryFormSchema.safeParse(value)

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
            event: buildCreateIncomeEventInput({
              profile,
              values: parsed.data,
            }),
          },
        })

        onCreated(created)
        formApi.reset(getIncomeEntryDefaultValues({
          profile,
          taxYearNumber,
        }))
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
