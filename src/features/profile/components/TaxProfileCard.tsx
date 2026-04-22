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
  calculateSubstantialPresenceTest,
  formatWeightedDays,
  getFederalTaxResidenceReason,
} from '@/features/profile/lib/federal-tax-residence'
import {
  citizenshipStatusOptions,
  federalTaxResidenceOptions,
  filingStatusOptions,
  stateInputFieldSchema,
  visaCategoryOptions,
} from '@/features/profile/schemas/tax-profile'
import {
  getStateLabel,
  usStateComboboxOptions,
} from '@/shared/lib/us-state-options'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { OptionCombobox } from '@/shared/ui/option-combobox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'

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

function getVisaContextLabel(profile: TaxProfileRecord | null | undefined) {
  const visaLabel = getOptionLabel(visaCategoryOptions, profile?.visaCategory)
    ?? 'No visa-specific override'

  if (profile?.isStudent) {
    return `${visaLabel} • Student`
  }

  return visaLabel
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
  const citizenshipLabel = getOptionLabel(
    citizenshipStatusOptions,
    profile?.citizenshipStatus,
  )
  const federalResidenceLabel = getOptionLabel(
    federalTaxResidenceOptions,
    profile?.federalTaxResidence,
  )
  const homeStateLabel = getStateLabel(profile?.homeState) ?? profile?.homeState
  const workStateLabel = getStateLabel(profile?.workState) ?? profile?.workState
  const isReady = Boolean(profile?.filingStatus && profile?.federalTaxResidence)
  const substantialPresence = calculateSubstantialPresenceTest({
    daysCurrentYear: profile?.substantialPresenceDaysCurrentYear,
    daysPriorYear: profile?.substantialPresenceDaysPriorYear,
    daysSecondPriorYear: profile?.substantialPresenceDaysSecondPriorYear,
  })
  const identityReason = getFederalTaxResidenceReason({
    citizenshipStatus: profile?.citizenshipStatus,
    hasGreenCard: profile?.hasGreenCard,
    daysCurrentYear: profile?.substantialPresenceDaysCurrentYear,
    daysPriorYear: profile?.substantialPresenceDaysPriorYear,
    daysSecondPriorYear: profile?.substantialPresenceDaysSecondPriorYear,
  })

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Personal information
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep filing status, residency tests, visa context, and state defaults inside this tax year workspace.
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
          supporting={identityReason}
          value={federalResidenceLabel ?? 'Not set'}
        />
        <SummaryRow
          label="Residency tests"
          supporting="Enter substantial-presence countable days after excluding exempt-individual days."
          value={[
            citizenshipLabel ?? 'Citizenship not set',
            profile?.citizenshipStatus === 'alien'
              ? profile?.hasGreenCard
                ? 'Green card test met'
                : `SPT weighted days ${formatWeightedDays(substantialPresence.weightedDays)}`
              : undefined,
          ].filter(Boolean).join(' • ')}
        />
        <SummaryRow
          label="Visa & payroll"
          supporting="Nonresident students on F-1 or J-1 default to FICA-exempt payroll treatment."
          value={getVisaContextLabel(profile)}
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
        <DialogContent className="w-[min(48rem,calc(100vw-2rem))]">
          <DialogHeader>
            <DialogTitle>Update personal information</DialogTitle>
            <DialogDescription>
              These values are saved to the current tax year and drive withholding defaults, residency assumptions, and section summaries.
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
            <FieldGroup className="gap-4">
              <div className="grid gap-4 md:grid-cols-2">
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
                  name="citizenshipStatus"
                  validators={{
                    onBlur: ({ value }) => value.trim().length > 0
                      ? undefined
                      : 'Choose a citizenship or territory status.',
                  }}
                >
                  {field => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Citizenship or territory status</FieldLabel>
                      <Select
                        onOpenChange={(open) => {
                          if (!open) {
                            field.handleBlur()
                          }
                        }}
                        onValueChange={value =>
                          field.handleChange(value as TaxProfileFormValues['citizenshipStatus'])}
                        value={field.state.value}
                      >
                        <SelectTrigger aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                          <SelectValue placeholder="Select your status" />
                        </SelectTrigger>
                        <SelectContent>
                          {citizenshipStatusOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        U.S. citizens and Puerto Rico residents bypass the green card and substantial presence tests.
                      </FieldDescription>
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
              </div>

              <form.Subscribe
                selector={state => ({
                  citizenshipStatus: state.values.citizenshipStatus,
                  hasGreenCard: state.values.hasGreenCard,
                  substantialPresenceDaysCurrentYear: state.values.substantialPresenceDaysCurrentYear,
                  substantialPresenceDaysPriorYear: state.values.substantialPresenceDaysPriorYear,
                  substantialPresenceDaysSecondPriorYear: state.values.substantialPresenceDaysSecondPriorYear,
                })}
              >
                {(values) => {
                  const currentDays = Number.parseInt(values.substantialPresenceDaysCurrentYear, 10) || 0
                  const priorDays = Number.parseInt(values.substantialPresenceDaysPriorYear, 10) || 0
                  const secondPriorDays = Number.parseInt(values.substantialPresenceDaysSecondPriorYear, 10) || 0
                  const normalizedCitizenshipStatus = values.citizenshipStatus.length === 0
                    ? undefined
                    : values.citizenshipStatus === 'alien'
                      ? 'alien'
                      : values.citizenshipStatus === 'us-citizen'
                        ? 'us-citizen'
                        : 'pr-resident'
                  const derivedIdentity = getOptionLabel(
                    federalTaxResidenceOptions,
                    normalizedCitizenshipStatus === undefined
                      ? undefined
                      : normalizedCitizenshipStatus === 'us-citizen'
                        ? 'us-citizen'
                        : normalizedCitizenshipStatus === 'pr-resident'
                          ? 'pr-resident'
                          : values.hasGreenCard
                            ? 'ra'
                            : calculateSubstantialPresenceTest({
                              daysCurrentYear: currentDays,
                              daysPriorYear: priorDays,
                              daysSecondPriorYear: secondPriorDays,
                            }).passes
                              ? 'ra'
                              : 'nra',
                  )
                  const derivedReason = getFederalTaxResidenceReason({
                    citizenshipStatus: normalizedCitizenshipStatus,
                    hasGreenCard: values.hasGreenCard,
                    daysCurrentYear: currentDays,
                    daysPriorYear: priorDays,
                    daysSecondPriorYear: secondPriorDays,
                  })
                  const substantialPresenceTest = calculateSubstantialPresenceTest({
                    daysCurrentYear: currentDays,
                    daysPriorYear: priorDays,
                    daysSecondPriorYear: secondPriorDays,
                  })

                  return (
                    <>
                      {values.citizenshipStatus === 'alien'
                        ? (
                            <div className="grid gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                              <form.Field name="hasGreenCard">
                                {field => (
                                  <Field orientation="responsive">
                                    <FieldTitle>Green card test</FieldTitle>
                                    <FieldContent>
                                      <div className="flex items-center gap-3">
                                        <Switch
                                          checked={field.state.value}
                                          onCheckedChange={field.handleChange}
                                        />
                                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                          {field.state.value ? 'Held a green card during this tax year' : 'No green card during this tax year'}
                                        </span>
                                      </div>
                                      <FieldDescription>
                                        Turn this on if the main taxpayer was a lawful permanent resident at any point during the tax year.
                                      </FieldDescription>
                                    </FieldContent>
                                  </Field>
                                )}
                              </form.Field>

                              {!values.hasGreenCard
                                ? (
                                    <div className="grid gap-4 md:grid-cols-3">
                                      <form.Field name="substantialPresenceDaysCurrentYear">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Current-year countable days</FieldLabel>
                                            <Input
                                              inputMode="numeric"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder="0"
                                              value={field.state.value}
                                            />
                                            <FieldDescription>
                                              IRS countable days for this tax year.
                                            </FieldDescription>
                                            <FieldError errors={field.state.meta.errors} />
                                          </Field>
                                        )}
                                      </form.Field>

                                      <form.Field name="substantialPresenceDaysPriorYear">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Prior-year countable days</FieldLabel>
                                            <Input
                                              inputMode="numeric"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder="0"
                                              value={field.state.value}
                                            />
                                            <FieldDescription>
                                              Countable days from one year earlier.
                                            </FieldDescription>
                                            <FieldError errors={field.state.meta.errors} />
                                          </Field>
                                        )}
                                      </form.Field>

                                      <form.Field name="substantialPresenceDaysSecondPriorYear">
                                        {field => (
                                          <Field>
                                            <FieldLabel>Second prior-year days</FieldLabel>
                                            <Input
                                              inputMode="numeric"
                                              onChange={event => field.handleChange(event.target.value)}
                                              placeholder="0"
                                              value={field.state.value}
                                            />
                                            <FieldDescription>
                                              Countable days from two years earlier.
                                            </FieldDescription>
                                            <FieldError errors={field.state.meta.errors} />
                                          </Field>
                                        )}
                                      </form.Field>
                                    </div>
                                  )
                                : null}

                              {!values.hasGreenCard
                                ? (
                                    <div className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                      Weighted substantial presence total:
                                      {' '}
                                      {formatWeightedDays(substantialPresenceTest.weightedDays)}
                                      {' '}
                                      days. Use IRS-countable days only and exclude exempt-individual days such as student days that do not count under Publication 519.
                                    </div>
                                  )
                                : null}
                            </div>
                          )
                        : null}

                      <Alert className="border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100">
                        <AlertTitle>Derived federal tax identity</AlertTitle>
                        <AlertDescription>
                          {derivedIdentity ?? 'Not ready yet'}
                          {' '}
                          {derivedReason}
                        </AlertDescription>
                      </Alert>
                    </>
                  )
                }}
              </form.Subscribe>

              <div className="grid gap-4 md:grid-cols-2">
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
                        F-1 and J-1 status can affect FICA defaults for nonresident students.
                      </FieldDescription>
                    </Field>
                  )}
                </form.Field>

                <form.Field name="isStudent">
                  {field => (
                    <Field>
                      <FieldLabel>Student status</FieldLabel>
                      <div className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                        <div className="pt-0.5">
                          <Switch
                            checked={field.state.value}
                            onCheckedChange={field.handleChange}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {field.state.value ? 'Main taxpayer is a student' : 'Main taxpayer is not a student'}
                          </div>
                          <FieldDescription className="mt-1 max-w-none text-balance">
                            Used for the default FICA handling on wage income entries.
                          </FieldDescription>
                        </div>
                      </div>
                    </Field>
                  )}
                </form.Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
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
                        options={usStateComboboxOptions}
                        placeholder="Search state name or code"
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
                        options={usStateComboboxOptions}
                        placeholder="Search state name or code"
                        value={field.state.value}
                      />
                      <FieldDescription>
                        Default work-state sourcing for wage entries.
                      </FieldDescription>
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
              </div>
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
