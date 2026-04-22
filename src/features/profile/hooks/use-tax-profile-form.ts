import type { TaxProfileFormValues, TaxProfileRecord } from '../types'

import { useForm } from '@tanstack/react-form-start'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'

import { taxProfileSchema } from '@/features/profile/schemas/tax-profile'
import { saveTaxProfileFn } from '@/features/profile/server/save-tax-profile.functions'

interface UseTaxProfileFormOptions {
  profile: TaxProfileRecord | null | undefined
  taxYearId: string
  onSaved: (profile: TaxProfileRecord) => void
}

function getDefaultValues(profile: TaxProfileRecord | null | undefined) {
  return {
    filingStatus: profile?.filingStatus ?? '',
    citizenshipStatus: profile?.citizenshipStatus ?? '',
    hasGreenCard: profile?.hasGreenCard ?? false,
    visaCategory: profile?.visaCategory ?? '',
    isStudent: profile?.isStudent ?? false,
    substantialPresenceDaysCurrentYear: `${profile?.substantialPresenceDaysCurrentYear ?? 0}`,
    substantialPresenceDaysPriorYear: `${profile?.substantialPresenceDaysPriorYear ?? 0}`,
    substantialPresenceDaysSecondPriorYear: `${profile?.substantialPresenceDaysSecondPriorYear ?? 0}`,
    homeState: profile?.homeState ?? '',
    workState: profile?.workState ?? '',
  } satisfies TaxProfileFormValues
}

export function useTaxProfileForm({
  profile,
  taxYearId,
  onSaved,
}: UseTaxProfileFormOptions) {
  const saveTaxProfile = useServerFn(saveTaxProfileFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const form = useForm({
    defaultValues: getDefaultValues(profile),
    onSubmit: async ({ formApi, value }) => {
      setSubmissionError(null)
      setSaveMessage(null)

      const parsed = taxProfileSchema.safeParse(value)

      if (!parsed.success) {
        setSubmissionError(
          parsed.error.issues[0]?.message ?? 'Enter a valid tax profile.',
        )
        return
      }

      try {
        const saved: TaxProfileRecord = await saveTaxProfile({
          data: {
            taxYearId,
            profile: value,
          },
        })

        onSaved(saved)
        setSaveMessage('Saved personal information for this tax year.')
        formApi.reset(getDefaultValues(saved))
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to save the tax profile.',
        )
      }
    },
  })

  return {
    form,
    saveMessage,
    submissionError,
  }
}
