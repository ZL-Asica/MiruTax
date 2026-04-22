import type { TaxProfileFormValues, TaxProfileRecord } from '../types'

import { CircleCheck, LoaderCircle, Save, ScrollText, TriangleAlert } from 'lucide-react'

import { useTaxProfileForm } from '@/features/profile/hooks/use-tax-profile-form'
import {
  federalTaxResidenceOptions,
  filingStatusOptions,
  stateInputFieldSchema,
  visaCategoryOptions,
} from '@/features/profile/schemas/tax-profile'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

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

export function TaxProfileCard({
  profile,
  taxYearId,
  onSaved,
}: TaxProfileCardProps) {
  const { form, saveMessage, submissionError } = useTaxProfileForm({
    profile,
    taxYearId,
    onSaved,
  })

  const summaryItems = [
    getOptionLabel(filingStatusOptions, profile?.filingStatus),
    getOptionLabel(
      federalTaxResidenceOptions,
      profile?.federalTaxResidence,
    ),
    getOptionLabel(visaCategoryOptions, profile?.visaCategory),
    profile?.homeState ? `Home ${profile.homeState}` : undefined,
    profile?.workState ? `Work ${profile.workState}` : undefined,
  ].filter(Boolean)

  const isReady = Boolean(
    profile?.filingStatus
    && profile?.federalTaxResidence,
  )

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              Personal information
            </h3>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Keep filing status, federal tax identity, visa context, and default states inside this tax year.
            </p>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {isReady ? 'Profile ready' : 'Needs setup'}
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1.3fr)_22rem]">
        <div className="border-b border-slate-200 px-5 py-5 xl:border-r xl:border-b-0 dark:border-slate-800">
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
                    <FieldLabel htmlFor="tax-profile-filing-status">
                      Filing status
                    </FieldLabel>
                    <Select
                      aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                      id="tax-profile-filing-status"
                      onBlur={field.handleBlur}
                      onChange={event =>
                        field.handleChange(
                          event.target.value as TaxProfileFormValues['filingStatus'],
                        )}
                      value={field.state.value}
                    >
                      <option value="">Select a filing status</option>
                      {filingStatusOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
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
                    <FieldLabel htmlFor="tax-profile-federal-tax-residence">
                      Federal tax residency
                    </FieldLabel>
                    <Select
                      aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                      id="tax-profile-federal-tax-residence"
                      onBlur={field.handleBlur}
                      onChange={event =>
                        field.handleChange(
                          event.target.value as TaxProfileFormValues['federalTaxResidence'],
                        )}
                      value={field.state.value}
                    >
                      <option value="">Select a federal tax status</option>
                      {federalTaxResidenceOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    <FieldDescription>
                      Used for the current year estimate until timeline-specific rules are modeled.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>

              <form.Field name="visaCategory">
                {field => (
                  <Field>
                    <FieldLabel htmlFor="tax-profile-visa-category">
                      Visa category
                    </FieldLabel>
                    <Select
                      id="tax-profile-visa-category"
                      onBlur={field.handleBlur}
                      onChange={event =>
                        field.handleChange(
                          event.target.value as TaxProfileFormValues['visaCategory'],
                        )}
                      value={field.state.value}
                    >
                      <option value="">Select if relevant</option>
                      {visaCategoryOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                    <FieldDescription>
                      Capture visa context now so later treaty or exempt-individual logic has a place to start.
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
                    <FieldLabel htmlFor="tax-profile-home-state">
                      Home state
                    </FieldLabel>
                    <Input
                      aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                      id="tax-profile-home-state"
                      maxLength={2}
                      onBlur={field.handleBlur}
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="IL"
                      value={field.state.value}
                    />
                    <FieldDescription>
                      Two-letter state or territory code for where you primarily live.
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
                    <FieldLabel htmlFor="tax-profile-work-state">
                      Work state
                    </FieldLabel>
                    <Input
                      aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                      id="tax-profile-work-state"
                      maxLength={2}
                      onBlur={field.handleBlur}
                      onChange={event => field.handleChange(event.target.value)}
                      placeholder="GA"
                      value={field.state.value}
                    />
                    <FieldDescription>
                      Used as a default sourcing state until event-level sourcing overrides it.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
            </FieldGroup>

            {saveMessage !== null
              ? (
                  <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <CircleCheck />
                    <AlertTitle>Profile saved</AlertTitle>
                    <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                      {saveMessage}
                    </AlertDescription>
                  </Alert>
                )
              : null}

            {submissionError !== null
              ? (
                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertTitle>Could not save tax profile</AlertTitle>
                    <AlertDescription>{submissionError}</AlertDescription>
                  </Alert>
                )
              : null}

            <form.Subscribe
              selector={state => ({
                canSubmit: state.canSubmit,
                isSubmitting: state.isSubmitting,
              })}
            >
              {state => (
                <Button
                  className="min-w-[12rem]"
                  disabled={!state.canSubmit || state.isSubmitting}
                  type="submit"
                >
                  {state.isSubmitting
                    ? (
                        <>
                          <LoaderCircle className="animate-spin" data-icon="inline-start" />
                          Saving…
                        </>
                      )
                    : (
                        <>
                          <Save data-icon="inline-start" />
                          Save profile
                        </>
                      )}
                </Button>
              )}
            </form.Subscribe>
          </form>
        </div>

        <aside className="space-y-4 bg-slate-50/70 px-5 py-5 dark:bg-slate-900/40">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950/70">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Current profile summary
            </p>
            {summaryItems.length > 0
              ? (
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {summaryItems.map(item => (
                      <li className="break-words" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )
              : (
                  <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    No year-specific assumptions saved yet.
                  </p>
                )}
          </div>

          <Alert className="border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100">
            <ScrollText />
            <AlertTitle>Year-scoped defaults</AlertTitle>
            <AlertDescription>
              These values seed the estimate for this filing year until residency periods and event-level sourcing add more detail.
            </AlertDescription>
          </Alert>
        </aside>
      </div>
    </section>
  )
}
