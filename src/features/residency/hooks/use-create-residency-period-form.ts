import type { ResidencyPeriodFormValues, ResidencyPeriodRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useEffect, useState } from 'react'

import { createResidencyPeriodFn } from '@/features/residency/server/create-residency-period.functions'
import { updateResidencyPeriodFn } from '@/features/residency/server/update-residency-period.functions'
import { createResidencyPeriodSchema } from '../schemas/residency-period'

interface UseCreateResidencyPeriodFormOptions {
  period?: ResidencyPeriodRecord | null
  taxYearId: string
  taxYearNumber: number
  onSaved: (record: ResidencyPeriodRecord) => void
}

function getDefaultValues(
  taxYearNumber: number,
  period?: ResidencyPeriodRecord | null,
) {
  if (period) {
    return {
      jurisdiction: period.jurisdiction,
      status: period.status,
      stateCode: period.stateCode ?? '',
      sourceStateCode: period.sourceStateCode ?? period.stateCode ?? '',
      startDate: period.startDate.toISOString().slice(0, 10),
      endDate: period.endDate.toISOString().slice(0, 10),
      stateTaxTreatment: period.stateTaxTreatment ?? '',
      stateStandardDeduction: period.stateStandardDeductionCents === undefined
        ? ''
        : (period.stateStandardDeductionCents / 100).toFixed(2),
      stateFlatRate: period.stateFlatRateBasisPoints === undefined
        ? ''
        : (period.stateFlatRateBasisPoints / 100).toFixed(2),
      stateCapitalGainsRate: period.stateCapitalGainsRateBasisPoints === undefined
        ? ''
        : (period.stateCapitalGainsRateBasisPoints / 100).toFixed(2),
      notes: period.notes ?? '',
    } satisfies ResidencyPeriodFormValues
  }

  return {
    jurisdiction: 'federal' as ResidencyPeriodFormValues['jurisdiction'],
    status: '',
    stateCode: '',
    sourceStateCode: '',
    startDate: `${taxYearNumber}-01-01`,
    endDate: `${taxYearNumber}-12-31`,
    stateTaxTreatment: '',
    stateStandardDeduction: '',
    stateFlatRate: '',
    stateCapitalGainsRate: '',
    notes: '',
  } satisfies ResidencyPeriodFormValues
}

export function useCreateResidencyPeriodForm({
  period,
  taxYearId,
  taxYearNumber,
  onSaved,
}: UseCreateResidencyPeriodFormOptions) {
  const createResidencyPeriod = useServerFn(createResidencyPeriodFn)
  const updateResidencyPeriod = useServerFn(updateResidencyPeriodFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: getDefaultValues(taxYearNumber, period),
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)

      const parsed = createResidencyPeriodSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid residency period.',
        )
        return
      }

      const serverValue = {
        ...value,
        stateTaxTreatment: value.stateTaxTreatment === ''
          ? undefined
          : value.stateTaxTreatment,
      }

      try {
        const saved = period
          ? await updateResidencyPeriod({
              data: {
                taxYearId,
                period: serverValue,
                periodId: period.id,
              },
            })
          : await createResidencyPeriod({
              data: {
                taxYearId,
                period: serverValue,
              },
            })

        onSaved(saved)
        formApi.reset(getDefaultValues(taxYearNumber))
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

  useEffect(() => {
    form.reset(getDefaultValues(taxYearNumber, period))
  }, [form, period, taxYearNumber])

  return {
    form,
    submissionError,
  }
}
