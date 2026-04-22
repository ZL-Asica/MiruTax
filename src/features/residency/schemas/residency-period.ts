import { z } from 'zod'

import { federalTaxResidenceFieldSchema, stateInputFieldSchema } from '@/features/profile/schemas/tax-profile'
import { residencyJurisdictionValues } from '@/shared/db/schema'
import { parseDateInput } from '@/shared/lib/date'

const dateFieldSchema = z
  .string()
  .trim()
  .min(1, 'Choose a start and end date.')
  .transform(parseDateInput)

const statusFieldSchema = z
  .string()
  .trim()
  .min(1, 'Choose a residency status.')

const stateResidencyStatusFieldSchema = z.enum([
  'resident',
  'part-year-resident',
  'nonresident',
])

export const createResidencyPeriodSchema = z.object({
  jurisdiction: z.enum(residencyJurisdictionValues),
  status: statusFieldSchema,
  stateCode: z.string().trim(),
  startDate: dateFieldSchema,
  endDate: dateFieldSchema,
  notes: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
}).superRefine((value, ctx) => {
  if (value.endDate < value.startDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'End date must be on or after the start date.',
      path: ['endDate'],
    })
  }

  if (value.jurisdiction === 'federal') {
    const federalResult = federalTaxResidenceFieldSchema.safeParse(value.status)

    if (!federalResult.success || federalResult.data === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Choose a federal tax residency status.',
        path: ['status'],
      })
    }
  }

  if (value.jurisdiction === 'state') {
    const stateStatusResult = stateResidencyStatusFieldSchema.safeParse(value.status)
    const stateCodeResult = stateInputFieldSchema.safeParse(value.stateCode)

    if (!stateStatusResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Choose a state residency status.',
        path: ['status'],
      })
    }

    if (!stateCodeResult.success || stateCodeResult.data === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide a two-letter state code.',
        path: ['stateCode'],
      })
    }
  }
}).transform(value => ({
  jurisdiction: value.jurisdiction,
  status: value.status,
  stateCode: value.jurisdiction === 'state'
    ? value.stateCode.trim().toUpperCase()
    : undefined,
  startDate: value.startDate,
  endDate: value.endDate,
  notes: value.notes,
}))

export type CreateResidencyPeriodInput = z.infer<typeof createResidencyPeriodSchema>

export const federalResidencyStatusOptions = [
  { label: 'Nonresident alien (NRA)', value: 'nra' },
  { label: 'Resident alien (RA)', value: 'ra' },
  { label: 'U.S. citizen', value: 'us-citizen' },
  { label: 'Puerto Rico resident', value: 'pr-resident' },
] as const

export const stateResidencyStatusOptions = [
  { label: 'Resident', value: 'resident' },
  { label: 'Part-year resident', value: 'part-year-resident' },
  { label: 'Nonresident', value: 'nonresident' },
] as const
