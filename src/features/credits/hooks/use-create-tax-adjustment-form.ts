import type { TaxAdjustmentFormValues, TaxAdjustmentRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useEffect, useState } from 'react'

import { createTaxAdjustmentFn } from '@/features/credits/server/create-tax-adjustment.functions'
import { updateTaxAdjustmentFn } from '@/features/credits/server/update-tax-adjustment.functions'
import { createTaxAdjustmentSchema } from '../schemas/tax-adjustment'

interface UseCreateTaxAdjustmentFormOptions {
  defaultKind?: TaxAdjustmentFormValues['kind']
  adjustment?: TaxAdjustmentRecord | null
  taxYearId: string
  taxYearNumber: number
  onSaved: (record: TaxAdjustmentRecord) => void
}

function getDefaultValues(
  defaultKind: TaxAdjustmentFormValues['kind'],
  taxYearNumber: number,
  adjustment?: TaxAdjustmentRecord | null,
) {
  if (adjustment) {
    return {
      kind: adjustment.kind,
      amount: (adjustment.amountCents / 100).toFixed(2),
      eventDate: adjustment.eventDate.toISOString().slice(0, 10),
      label: adjustment.label,
      appliesToFederal: adjustment.appliesToFederal,
      stateScope: adjustment.stateScope,
      stateCode: adjustment.stateCode ?? '',
      notes: adjustment.notes ?? '',
    } satisfies TaxAdjustmentFormValues
  }

  return {
    kind: defaultKind,
    amount: '',
    eventDate: `${taxYearNumber}-01-01`,
    label: '',
    appliesToFederal: true,
    stateScope: 'none',
    stateCode: '',
    notes: '',
  } satisfies TaxAdjustmentFormValues
}

export function useCreateTaxAdjustmentForm({
  defaultKind = 'credit',
  adjustment,
  taxYearId,
  taxYearNumber,
  onSaved,
}: UseCreateTaxAdjustmentFormOptions) {
  const createTaxAdjustment = useServerFn(createTaxAdjustmentFn)
  const updateTaxAdjustment = useServerFn(updateTaxAdjustmentFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: getDefaultValues(defaultKind, taxYearNumber, adjustment),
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
        const saved = adjustment
          ? await updateTaxAdjustment({
              data: {
                adjustment: value,
                adjustmentId: adjustment.id,
                taxYearId,
              },
            })
          : await createTaxAdjustment({
              data: {
                taxYearId,
                adjustment: value,
              },
            })

        onSaved(saved)
        formApi.reset(getDefaultValues(defaultKind, taxYearNumber))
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

  useEffect(() => {
    form.reset(getDefaultValues(defaultKind, taxYearNumber, adjustment))
  }, [adjustment, defaultKind, form, taxYearNumber])

  return {
    form,
    submissionError,
  }
}
