import type { TaxYearRecord } from '../types'

import { LoaderCircle, Plus } from 'lucide-react'
import { createTaxYearSchema } from '@/features/tax-years/schemas/tax-year'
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
import { useCreateTaxYearForm } from '../hooks/use-create-tax-year-form'

interface TaxYearCreateFormProps {
  onCreated: (record: TaxYearRecord) => void
}

export function TaxYearCreateForm({
  onCreated,
}: TaxYearCreateFormProps) {
  const { form, submissionError } = useCreateTaxYearForm({ onCreated })

  return (
    <Card className="border-white/60 bg-white/88 shadow-lg shadow-slate-950/5 motion-safe:animate-[page-enter_560ms_ease-out]">
      <CardHeader className="gap-3">
        <Badge className="w-fit rounded-full" variant="secondary">
          New workspace
        </Badge>
        <CardTitle>Create a tax year</CardTitle>
        <CardDescription>
          One workspace per filing year keeps withholding, credits, and later refund estimates explainable.
        </CardDescription>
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
              name="year"
              validators={{
                onBlur: (value) => {
                  const result = createTaxYearSchema.shape.year.safeParse(
                    value.value,
                  )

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
                  <FieldLabel htmlFor="tax-year-year">Year</FieldLabel>
                  <Input
                    aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                    className="bg-background"
                    id="tax-year-year"
                    inputMode="numeric"
                    onBlur={field.handleBlur}
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="2026"
                    value={field.state.value}
                  />
                  <FieldDescription>
                    Use the filing year you want to monitor as the umbrella ledger.
                  </FieldDescription>
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            </form.Field>

            <form.Field
              name="label"
              validators={{
                onBlur: (value) => {
                  const result = createTaxYearSchema.shape.label.safeParse(
                    value.value,
                  )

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
                  <FieldLabel htmlFor="tax-year-label">Label</FieldLabel>
                  <Input
                    aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                    className="bg-background"
                    id="tax-year-label"
                    onBlur={field.handleBlur}
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="2026 Tax Year"
                    value={field.state.value}
                  />
                  <FieldDescription>
                    Optional display name for the workspace card.
                  </FieldDescription>
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {submissionError !== null
            ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not create workspace</AlertTitle>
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
                        Creating workspace...
                      </>
                    )
                  : (
                      <>
                        <Plus data-icon="inline-start" />
                        Create tax year
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </CardContent>
    </Card>
  )
}
