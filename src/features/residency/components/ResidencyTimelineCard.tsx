import type { ResidencyPeriodRecord } from '../types'

import { LoaderCircle, MapPinned, Plus } from 'lucide-react'

import { useCreateResidencyPeriodForm } from '@/features/residency/hooks/use-create-residency-period-form'
import {
  federalResidencyStatusOptions,
  stateResidencyStatusOptions,
} from '@/features/residency/schemas/residency-period'
import { formatShortDate } from '@/shared/lib/formatters'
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
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

interface ResidencyTimelineCardProps {
  taxYearId: string
  taxYearNumber: number
  periods: ResidencyPeriodRecord[]
  onCreated: (record: ResidencyPeriodRecord) => void
}

export function ResidencyTimelineCard({
  taxYearId,
  taxYearNumber,
  periods,
  onCreated,
}: ResidencyTimelineCardProps) {
  const { form, submissionError } = useCreateResidencyPeriodForm({
    taxYearId,
    taxYearNumber,
    onCreated,
  })

  return (
    <Card className="border-white/60 bg-white/92 shadow-lg shadow-slate-950/5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge className="w-fit rounded-full" variant="secondary">
              Residency timeline
            </Badge>
            <CardTitle>Track tax status periods</CardTitle>
          </div>
          <Badge className="rounded-full" variant="outline">
            {periods.length}
            {' '}
            periods
          </Badge>
        </div>
        <CardDescription>
          Capture federal tax residency and state residency changes as dated
          periods instead of one static assumption.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <form
          className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup className="md:grid-cols-2">
            <form.Field name="jurisdiction">
              {field => (
                <Field>
                  <FieldLabel htmlFor="residency-jurisdiction">Jurisdiction</FieldLabel>
                  <Select
                    id="residency-jurisdiction"
                    onChange={event => field.handleChange(event.target.value as 'federal' | 'state')}
                    value={field.state.value}
                  >
                    <option value="federal">Federal</option>
                    <option value="state">State</option>
                  </Select>
                </Field>
              )}
            </form.Field>

            <form.Subscribe selector={state => state.values.jurisdiction}>
              {jurisdiction => (
                <form.Field name="status">
                  {field => (
                    <Field>
                      <FieldLabel htmlFor="residency-status">Status</FieldLabel>
                      <Select
                        id="residency-status"
                        onChange={event => field.handleChange(event.target.value)}
                        value={field.state.value}
                      >
                        <option value="">
                          {jurisdiction === 'federal'
                            ? 'Select a federal status'
                            : 'Select a state status'}
                        </option>
                        {(jurisdiction === 'federal'
                          ? federalResidencyStatusOptions
                          : stateResidencyStatusOptions)
                          .map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                      </Select>
                    </Field>
                  )}
                </form.Field>
              )}
            </form.Subscribe>

            <form.Field name="startDate">
              {field => (
                <Field>
                  <FieldLabel htmlFor="residency-start-date">Start date</FieldLabel>
                  <Input
                    id="residency-start-date"
                    onChange={event => field.handleChange(event.target.value)}
                    type="date"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="endDate">
              {field => (
                <Field>
                  <FieldLabel htmlFor="residency-end-date">End date</FieldLabel>
                  <Input
                    id="residency-end-date"
                    onChange={event => field.handleChange(event.target.value)}
                    type="date"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>

            <form.Subscribe selector={state => state.values.jurisdiction}>
              {jurisdiction => jurisdiction === 'state'
                ? (
                    <form.Field name="stateCode">
                      {field => (
                        <Field>
                          <FieldLabel htmlFor="residency-state-code">State</FieldLabel>
                          <Input
                            id="residency-state-code"
                            maxLength={2}
                            onChange={event => field.handleChange(event.target.value)}
                            placeholder="IL"
                            value={field.state.value}
                          />
                          <FieldDescription>Two-letter state code.</FieldDescription>
                        </Field>
                      )}
                    </form.Field>
                  )
                : null}
            </form.Subscribe>

            <form.Field name="notes">
              {field => (
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="residency-notes">Notes</FieldLabel>
                  <Input
                    id="residency-notes"
                    onChange={event => field.handleChange(event.target.value)}
                    placeholder="Moved midyear, status change, or supporting note"
                    value={field.state.value}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {submissionError !== null
            ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not save residency period</AlertTitle>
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
                className="rounded-full"
                disabled={!state.canSubmit || state.isSubmitting}
                type="submit"
              >
                {state.isSubmitting
                  ? (
                      <>
                        <LoaderCircle className="animate-spin" data-icon="inline-start" />
                        Saving period...
                      </>
                    )
                  : (
                      <>
                        <Plus data-icon="inline-start" />
                        Add period
                      </>
                    )}
              </Button>
            )}
          </form.Subscribe>
        </form>

        {periods.length === 0
          ? (
              <Alert>
                <MapPinned />
                <AlertTitle>No residency periods yet</AlertTitle>
                <AlertDescription>
                  Add the federal status and any state residency spans that apply
                  to this tax year.
                </AlertDescription>
              </Alert>
            )
          : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Jurisdiction</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Coverage</th>
                      <th className="px-4 py-3 font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map(period => (
                      <tr className="border-t border-slate-200" key={period.id}>
                        <td className="px-4 py-3">
                          {period.jurisdiction === 'federal'
                            ? 'Federal'
                            : period.stateCode}
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {period.status.replaceAll('-', ' ')}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatShortDate(period.startDate)}
                          {' '}
                          to
                          {' '}
                          {formatShortDate(period.endDate)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {period.notes ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </CardContent>
    </Card>
  )
}
