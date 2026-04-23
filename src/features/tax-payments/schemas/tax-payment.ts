import { z } from 'zod'

import { residencyJurisdictionValues, taxPaymentTypeValues } from '@/shared/db/schema'
import { parseDateInput } from '@/shared/lib/date'
import { parseCurrencyInputToCents } from '@/shared/lib/money'
import { optionalStateInputFieldSchema } from '@/shared/lib/state-input'

const amountFieldSchema = z
  .string()
  .trim()
  .refine(value => Number.isFinite(parseCurrencyInputToCents(value)), {
    message: 'Enter a valid dollar amount.',
  })
  .transform(parseCurrencyInputToCents)
  .refine(value => value > 0, {
    message: 'Amount must be greater than zero.',
  })

export const createTaxPaymentSchema = z.object({
  type: z.enum(taxPaymentTypeValues),
  jurisdiction: z.enum(residencyJurisdictionValues),
  amount: amountFieldSchema,
  eventDate: z
    .string()
    .trim()
    .min(1, 'Choose the payment date.')
    .transform(parseDateInput),
  stateCode: z.string().trim(),
  label: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
  notes: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
}).superRefine((value, ctx) => {
  if (value.jurisdiction === 'state') {
    const stateCodeResult = optionalStateInputFieldSchema.safeParse(value.stateCode)

    if (!stateCodeResult.success || stateCodeResult.data === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide a two-letter state code.',
        path: ['stateCode'],
      })
    }
  }
}).transform(value => ({
  type: value.type,
  jurisdiction: value.jurisdiction,
  amountCents: value.amount,
  eventDate: value.eventDate,
  stateCode: value.jurisdiction === 'state'
    ? optionalStateInputFieldSchema.parse(value.stateCode)
    : undefined,
  label: value.label,
  notes: value.notes,
}))

export type CreateTaxPaymentInput = z.infer<typeof createTaxPaymentSchema>

export const taxPaymentTypeOptions = [
  { label: 'Payroll withholding', value: 'withholding' },
  { label: 'Estimated payment', value: 'estimated-payment' },
] as const

export const taxPaymentJurisdictionOptions = [
  { label: 'Federal', value: 'federal' },
  { label: 'State', value: 'state' },
] as const
