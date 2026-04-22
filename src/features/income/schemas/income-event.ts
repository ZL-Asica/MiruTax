import { z } from 'zod'

import { stateInputFieldSchema } from '@/features/profile/schemas/tax-profile'
import { incomeCategoryValues } from '@/shared/db/schema'
import { parseDateInput } from '@/shared/lib/date'
import { parseCurrencyInputToCents } from '@/shared/lib/money'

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

export const createIncomeEventSchema = z.object({
  category: z.enum(incomeCategoryValues),
  amount: amountFieldSchema,
  eventDate: z
    .string()
    .trim()
    .min(1, 'Choose the income date.')
    .transform(parseDateInput),
  sourceState: z
    .string()
    .trim()
    .transform(value => (value === '' ? undefined : value))
    .pipe(stateInputFieldSchema.optional()),
  description: z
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
}).transform(value => ({
  category: value.category,
  amountCents: value.amount,
  eventDate: value.eventDate,
  sourceState: value.sourceState,
  description: value.description,
  notes: value.notes,
}))

export type CreateIncomeEventInput = z.infer<typeof createIncomeEventSchema>

export const incomeCategoryOptions = [
  { label: 'Salary or wages', value: 'salary' },
  { label: 'Bonus', value: 'bonus' },
  { label: 'Interest', value: 'interest' },
  { label: 'Dividends', value: 'dividends' },
  { label: 'Qualified dividends', value: 'qualified-dividends' },
  { label: 'Short-term capital gains', value: 'short-term-capital-gains' },
  { label: 'Long-term capital gains', value: 'long-term-capital-gains' },
  { label: 'Tax-exempt interest', value: 'tax-exempt-interest' },
  { label: 'Other income', value: 'other-income' },
] as const
