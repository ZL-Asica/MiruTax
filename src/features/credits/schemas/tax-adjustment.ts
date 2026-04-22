import { z } from 'zod'

import { taxAdjustmentKindValues } from '@/shared/db/schema'
import { parseDateInput } from '@/shared/lib/date'
import { parseCurrencyInputToCents } from '@/shared/lib/money'

const amountFieldSchema = z
  .string()
  .trim()
  .refine(value => Number.isFinite(parseCurrencyInputToCents(value)), {
    message: 'Enter a valid dollar amount.',
  })
  .transform(parseCurrencyInputToCents)
  .refine(value => value !== 0, {
    message: 'Amount cannot be zero.',
  })

export const createTaxAdjustmentSchema = z.object({
  kind: z.enum(taxAdjustmentKindValues),
  amount: amountFieldSchema,
  eventDate: z
    .string()
    .trim()
    .min(1, 'Choose the effective date.')
    .transform(parseDateInput),
  label: z
    .string()
    .trim()
    .min(1, 'Add a label for this entry.')
    .max(80),
  notes: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
}).transform(value => ({
  kind: value.kind,
  amountCents: value.amount,
  eventDate: value.eventDate,
  label: value.label,
  notes: value.notes,
}))

export type CreateTaxAdjustmentInput = z.infer<typeof createTaxAdjustmentSchema>

export const taxAdjustmentKindOptions = [
  { label: 'Credit', value: 'credit' },
  { label: 'Deduction', value: 'deduction' },
  { label: 'Adjustment', value: 'adjustment' },
  { label: 'Manual override', value: 'manual-override' },
] as const
