import type { IncomeEventRecord } from '../types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useEffect, useState } from 'react'

import { createIncomeEventFn } from '@/features/income/server/create-income-event.functions'
import { updateIncomeEventFn } from '@/features/income/server/update-income-event.functions'
import {
  buildCreateIncomeEventInput,
  getIncomeEntryDefaultValues,
  getIncomeEntryFormValuesFromRecord,
  incomeEntryFormSchema,
} from '../schemas/income-event'

interface UseCreateIncomeEventFormOptions {
  event?: IncomeEventRecord | null
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  taxYearId: string
  taxYearNumber: number
  onSaved: (record: IncomeEventRecord) => void
}

export function useCreateIncomeEventForm({
  event,
  profile,
  residencyPeriods,
  taxYearId,
  taxYearNumber,
  onSaved,
}: UseCreateIncomeEventFormOptions) {
  const createIncomeEvent = useServerFn(createIncomeEventFn)
  const updateIncomeEvent = useServerFn(updateIncomeEventFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const defaultValues = event
    ? getIncomeEntryFormValuesFromRecord(event)
    : getIncomeEntryDefaultValues({
        profile,
        residencyPeriods,
        taxYearNumber,
      })

  const form = useForm({
    defaultValues,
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
        const payload = buildCreateIncomeEventInput({
          profile,
          values: parsed.data,
        })
        const saved = event
          ? await updateIncomeEvent({
              data: {
                taxYearId,
                event: payload,
                eventId: event.id,
              },
            })
          : await createIncomeEvent({
              data: {
                taxYearId,
                event: payload,
              },
            })

        onSaved(saved)
        formApi.reset(getIncomeEntryDefaultValues({
          profile,
          residencyPeriods,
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

  useEffect(() => {
    form.reset(event
      ? getIncomeEntryFormValuesFromRecord(event)
      : getIncomeEntryDefaultValues({
          profile,
          residencyPeriods,
          taxYearNumber,
        }))
  }, [event, form, profile, residencyPeriods, taxYearNumber])

  return {
    form,
    submissionError,
  }
}
