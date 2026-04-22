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
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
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
  ].filter(Boolean)

  const isReady = Boolean(
    profile?.filingStatus
    && profile?.federalTaxResidence,
  )

  return (
    <Card className="border-white/60 bg-white/88 shadow-lg shadow-slate-950/5 motion-safe:animate-[page-enter_540ms_ease-out]">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge className="w-fit rounded-full" variant="secondary">
            Personal information
          </Badge>

          <Badge
            className="rounded-full"
            variant={isReady ? 'secondary' : 'outline'}
          >
            {isReady ? 'Assumptions set' : 'Needs assumptions'}
          </Badge>
        </div>

        <CardTitle>Set year-specific personal info</CardTitle>
        <CardDescription>
          Keep filing status, federal tax residency, visa context, and default states inside this tax year workspace.
        </CardDescription>

        {summaryItems.length > 0
          ? (
              <div className="flex flex-wrap gap-2">
                {summaryItems.map(item => (
                  <Badge className="rounded-full" key={item} variant="outline">
                    {item}
                  </Badge>
                ))}
              </div>
            )
          : null}
      </CardHeader>

      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field
              name="filingStatus"
              validators={{
                onBlur: ({ value }) => value.trim().length > 0
                  ? undefined
                  : 'Choose a filing status assumption.',
              }}
            >
              {field => (
                <Field
                  data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                >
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
                    Use the assumption you want later projections to build from.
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
                <Field
                  data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                >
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
                    This is the current year-wide default until status periods are modeled separately.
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
                    Capture the visa context now so later exempt-individual and treaty logic has a place to start.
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
                <Field
                  data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                >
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
                    Two-letter default state or territory code for where you primarily live.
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
                <Field
                  data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                >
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
                    Use this as the default sourcing state until individual income events override it.
                  </FieldDescription>
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {saveMessage !== null
            ? (
                <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
                  <CircleCheck />
                  <AlertTitle>Profile saved</AlertTitle>
                  <AlertDescription className="text-emerald-800">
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
                className="w-full rounded-full"
                disabled={!state.canSubmit || state.isSubmitting}
                size="lg"
                type="submit"
              >
                {state.isSubmitting
                  ? (
                      <>
                        <LoaderCircle className="animate-spin" data-icon="inline-start" />
                        Saving profile...
                      </>
                    )
                  : (
                      <>
                        <Save data-icon="inline-start" />
                        Save personal information
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>

          <Alert className="border-slate-200 bg-slate-50/90 text-slate-900">
            <ScrollText />
            <AlertTitle>Year-scoped defaults</AlertTitle>
            <AlertDescription>
              These defaults seed the projection for this tax year until the
              residency timeline and event-level sourcing take over.
            </AlertDescription>
          </Alert>
        </form>
      </CardContent>
    </Card>
  )
}
