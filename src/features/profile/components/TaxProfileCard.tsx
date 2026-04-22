import type { TaxProfileFormValues, TaxProfileRecord } from '../types'

import {
  CircleCheck,
  LoaderCircle,
  PencilLine,
  Save,
  ScrollText,
  TriangleAlert,
} from 'lucide-react'
import { useState } from 'react'

import { useTaxProfileForm } from '@/features/profile/hooks/use-tax-profile-form'
import {
  federalTaxResidenceOptions,
  filingStatusOptions,
  stateInputFieldSchema,
  visaCategoryOptions,
} from '@/features/profile/schemas/tax-profile'
import { getStateLabel, usStateOptions } from '@/shared/lib/us-state-options'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { OptionCombobox } from '@/shared/ui/option-combobox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'

interface TaxProfileCardProps {
  profile: TaxProfileRecord | null | undefined
  taxYearId: string
  onSaved: (profile: TaxProfileRecord) => void
}

function getOptionLabel(
  options: ReadonlyArray<{ label: string, value: string }>,
  value: string | undefined,
) {
  return options.find(option => option.value === value)?.label
}

function SummaryRow({
  label,
  value,
  supporting,
}: {
  label: string
  value: string
  supporting: string
}) {
  return (
    <div className="grid gap-2 border-b border-slate-200 px-4 py-3 last:border-b-0 md:grid-cols-[12rem_minmax(0,1fr)] dark:border-slate-800">
      <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
        {label}
      </div>
      <div className="min-w-0">
        <div className="break-words text-sm font-semibold text-slate-950 dark:text-slate-50">
          {value}
        </div>
        <div className="break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
          {supporting}
        </div>
      </div>
    </div>
  )
}

export function TaxProfileCard({
  profile,
  taxYearId,
  onSaved,
}: TaxProfileCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { form, saveMessage, submissionError } = useTaxProfileForm({
    profile,
    taxYearId,
    onSaved: (savedProfile) => {
      onSaved(savedProfile)
      setIsDialogOpen(false)
    },
  })

  const filingStatusLabel = getOptionLabel(filingStatusOptions, profile?.filingStatus)
  const federalResidenceLabel = getOptionLabel(
    federalTaxResidenceOptions,
    profile?.federalTaxResidence,
  )
  const visaCategoryLabel = getOptionLabel(visaCategoryOptions, profile?.visaCategory)
  const homeStateLabel = getStateLabel(profile?.homeState) ?? profile?.homeState
  const workStateLabel = getStateLabel(profile?.workState) ?? profile?.workState
  const isReady = Boolean(profile?.filingStatus && profile?.federalTaxResidence)

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Personal information
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep filing status, federal tax identity, visa context, and state defaults inside this tax year workspace.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {isReady ? 'Profile ready' : 'Needs setup'}
            </div>
            <Button
              className="shrink-0"
              onClick={() => setIsDialogOpen(true)}
              type="button"
              variant="outline"
            >
              <PencilLine />
              {profile ? 'Edit details' : 'Set up profile'}
            </Button>
          </div>
        </div>
      </div>

      <div>
        <SummaryRow
          label="Filing status"
          supporting="Controls the baseline federal estimate."
          value={filingStatusLabel ?? 'Not set'}
        />
        <SummaryRow
          label="Federal tax identity"
          supporting="Used for the current-year estimate and withholding defaults."
          value={federalResidenceLabel ?? 'Not set'}
        />
        <SummaryRow
          label="Visa context"
          supporting="Feeds FICA exemption defaults and later treaty logic."
          value={visaCategoryLabel ?? 'No visa-specific override'}
        />
        <SummaryRow
          label="State defaults"
          supporting="Used as default sourcing and residency context until row-level overrides are added."
          value={[
            homeStateLabel !== undefined ? `Home ${homeStateLabel}` : undefined,
            workStateLabel !== undefined ? `Work ${workStateLabel}` : undefined,
          ].filter(Boolean).join(' • ') || 'No default states set'}
        />
      </div>

      <Dialog onOpenChange={setIsDialogOpen} open={isDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update personal information</DialogTitle>
            <DialogDescription>
              These values are saved to the current tax year and drive withholding defaults, filing assumptions, and section summaries.
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup className="grid gap-4 md:grid-cols-2">
              <form.Field
                name="filingStatus"
                validators={{
                  onBlur: ({ value }) => value.trim().length > 0
                    ? undefined
                    : 'Choose a filing status assumption.',
                }}
              >
                {field => (
                  <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                    <FieldLabel>Filing status</FieldLabel>
                    <Select
                      onOpenChange={(open) => {
                        if (!open) {
                          field.handleBlur()
                        }
                      }}
                      onValueChange={value =>
                        field.handleChange(value as TaxProfileFormValues['filingStatus'])}
                      value={field.state.value}
                    >
                      <SelectTrigger aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                        <SelectValue placeholder="Select a filing status" />
                      </SelectTrigger>
                      <SelectContent>
                        {filingStatusOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      This is the baseline filing posture for the year.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>

              <form.Field
                name="federalTaxResidence"
                validators={{
                  onBlur: ({ value }) => value.trim().length > 0
                    ? undefined
                    : 'Choose a federal tax residency assumption.',
                }}
              >
                {field => (
                  <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                    <FieldLabel>Federal tax residency</FieldLabel>
                    <Select
                      onOpenChange={(open) => {
                        if (!open) {
                          field.handleBlur()
                        }
                      }}
                      onValueChange={value =>
                        field.handleChange(value as TaxProfileFormValues['federalTaxResidence'])}
                      value={field.state.value}
                    >
                      <SelectTrigger aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                        <SelectValue placeholder="Select a federal tax status" />
                      </SelectTrigger>
                      <SelectContent>
                        {federalTaxResidenceOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      Used for the current year estimate and payroll defaults.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>

              <form.Field name="visaCategory">
                {field => (
                  <Field>
                    <FieldLabel>Visa category</FieldLabel>
                    <Select
                      onOpenChange={(open) => {
                        if (!open) {
                          field.handleBlur()
                        }
                      }}
                      onValueChange={value =>
                        field.handleChange(value as TaxProfileFormValues['visaCategory'])}
                      value={field.state.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select if relevant" />
                      </SelectTrigger>
                      <SelectContent>
                        {visaCategoryOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription>
                      F-1 and J-1 can affect wage withholding defaults for nonresidents.
                    </FieldDescription>
                  </Field>
                )}
              </form.Field>

              <form.Field
                name="homeState"
                validators={{
                  onBlur: ({ value }) => {
                    const result = stateInputFieldSchema.safeParse(value)
                    return result.success
                      ? undefined
                      : result.error.issues[0]?.message
                  },
                }}
              >
                {field => (
                  <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                    <FieldLabel>Home state</FieldLabel>
                    <OptionCombobox
                      onChange={(value) => {
                        field.handleChange(value)
                        field.handleBlur()
                      }}
                      options={usStateOptions}
                      placeholder="Search a state"
                      value={field.state.value}
                    />
                    <FieldDescription>
                      Primary resident state for the year.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>

              <form.Field
                name="workState"
                validators={{
                  onBlur: ({ value }) => {
                    const result = stateInputFieldSchema.safeParse(value)
                    return result.success
                      ? undefined
                      : result.error.issues[0]?.message
                  },
                }}
              >
                {field => (
                  <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                    <FieldLabel>Work state</FieldLabel>
                    <OptionCombobox
                      onChange={(value) => {
                        field.handleChange(value)
                        field.handleBlur()
                      }}
                      options={usStateOptions}
                      placeholder="Search a state"
                      value={field.state.value}
                    />
                    <FieldDescription>
                      Default work-state sourcing for wage entries.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
            </FieldGroup>

            {submissionError !== null
              ? (
                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertTitle>Could not save personal information</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            {saveMessage !== null
              ? (
                  <Alert>
                    <CircleCheck />
                    <AlertTitle>Saved</AlertTitle>
                    <AlertDescription>{saveMessage}</AlertDescription>
                  </Alert>
                )
              : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <ScrollText className="size-4" />
                Saved to this tax year only.
              </div>
              <Button disabled={form.state.isSubmitting} type="submit">
                {form.state.isSubmitting
                  ? (
                      <>
                        <LoaderCircle className="animate-spin" />
                        Saving…
                      </>
                    )
                  : (
                      <>
                        <Save />
                        Save personal information
                      </>
                    )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
