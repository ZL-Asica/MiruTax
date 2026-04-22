import { z } from 'zod'

import {
  taxAdjustmentKindValues,
  taxAdjustmentStateScopeValues,
} from '@/shared/db/schema'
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
  appliesToFederal: z.boolean(),
  stateScope: z.enum(taxAdjustmentStateScopeValues),
  stateCode: z.string().trim(),
  notes: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
}).superRefine((value, ctx) => {
  if (!value.appliesToFederal && value.stateScope === 'none') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Apply the entry to federal, state, or both.',
      path: ['stateScope'],
    })
  }

  if (value.stateScope === 'specific-state') {
    const stateCodeResult = optionalStateInputFieldSchema.safeParse(value.stateCode)

    if (!stateCodeResult.success || stateCodeResult.data === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Choose a specific state for this entry.',
        path: ['stateCode'],
      })
    }
  }
}).transform(value => ({
  kind: value.kind,
  amountCents: value.amount,
  eventDate: value.eventDate,
  label: value.label,
  appliesToFederal: value.appliesToFederal,
  stateScope: value.stateScope,
  stateCode: value.stateScope === 'specific-state'
    ? optionalStateInputFieldSchema.parse(value.stateCode)
    : undefined,
  notes: value.notes,
}))

export type CreateTaxAdjustmentInput = z.infer<typeof createTaxAdjustmentSchema>

export const taxAdjustmentKindOptions = [
  { label: 'Credit', value: 'credit' },
  { label: 'Deduction', value: 'deduction' },
  { label: 'Adjustment', value: 'adjustment' },
  { label: 'Manual override', value: 'manual-override' },
] as const

export const taxAdjustmentStateScopeOptions = [
  {
    label: 'No state return',
    value: 'none',
    description: 'Keep this entry out of any state estimate.',
  },
  {
    label: 'Residence state on that date',
    value: 'residency-state-at-date',
    description: 'Apply it to the resident state that covers the entry date.',
  },
  {
    label: 'Specific state',
    value: 'specific-state',
    description: 'Apply it only to one named state.',
  },
  {
    label: 'All states on timeline',
    value: 'all-residency-states',
    description: 'Apply it to every state in the residency timeline, including resident, part-year, and nonresident states.',
  },
] as const
