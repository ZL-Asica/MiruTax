import { z } from 'zod'

import { federalTaxResidenceFieldSchema } from '@/features/profile/schemas/tax-profile'
import { residencyJurisdictionValues, stateTaxTreatmentValues } from '@/shared/db/schema'
import { parseDateInput } from '@/shared/lib/date'
import { parseCurrencyInputToCents } from '@/shared/lib/money'
import { optionalStateInputFieldSchema } from '@/shared/lib/state-input'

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

const optionalAmountFieldSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .refine(value => value === undefined || Number.isFinite(parseCurrencyInputToCents(value)), {
    message: 'Enter a valid dollar amount.',
  })
  .transform(value => (value === undefined ? undefined : parseCurrencyInputToCents(value)))
  .refine(value => value === undefined || value >= 0, {
    message: 'Amount cannot be negative.',
  })

const optionalPercentFieldSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .refine(value => value === undefined || /^\d+(?:\.\d{1,4})?$/.test(value), {
    message: 'Enter a valid percentage.',
  })
  .transform((value) => {
    if (value === undefined) {
      return undefined
    }

    return Math.round(Number.parseFloat(value) * 100)
  })
  .refine(value => value === undefined || value <= 10_000, {
    message: 'Enter a percentage between 0 and 100.',
  })

export const createResidencyPeriodSchema = z.object({
  jurisdiction: z.enum(residencyJurisdictionValues),
  status: statusFieldSchema,
  stateCode: z.string().trim(),
  sourceStateCode: z.string().trim(),
  startDate: dateFieldSchema,
  endDate: dateFieldSchema,
  stateTaxTreatment: z
    .union([z.enum(stateTaxTreatmentValues), z.literal('')])
    .transform(value => (value === '' ? undefined : value)),
  stateStandardDeduction: optionalAmountFieldSchema,
  stateFlatRate: optionalPercentFieldSchema,
  stateCapitalGainsRate: optionalPercentFieldSchema,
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
    const stateCodeResult = optionalStateInputFieldSchema.safeParse(value.stateCode)
    const sourceStateCodeResult = optionalStateInputFieldSchema.safeParse(value.sourceStateCode)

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

    if (!sourceStateCodeResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Use a U.S. state or territory abbreviation or full name.',
        path: ['sourceStateCode'],
      })
    }

    if (value.stateTaxTreatment === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Choose the state tax treatment for this period.',
        path: ['stateTaxTreatment'],
      })
    }

    if ((value.stateTaxTreatment === 'flat' || value.stateTaxTreatment === 'custom')
      && value.stateFlatRate === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter the state tax rate for this treatment.',
        path: ['stateFlatRate'],
      })
    }

    if (value.stateTaxTreatment === 'capital-gains-only'
      && value.stateCapitalGainsRate === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter the capital gains tax rate for this treatment.',
        path: ['stateCapitalGainsRate'],
      })
    }
  }
}).transform(value => ({
  jurisdiction: value.jurisdiction,
  status: value.status,
  stateCode: value.jurisdiction === 'state'
    ? optionalStateInputFieldSchema.parse(value.stateCode)
    : undefined,
  sourceStateCode: value.jurisdiction === 'state'
    ? optionalStateInputFieldSchema.parse(value.sourceStateCode)
    : undefined,
  startDate: value.startDate,
  endDate: value.endDate,
  stateTaxTreatment: value.jurisdiction === 'state'
    ? value.stateTaxTreatment
    : undefined,
  stateStandardDeductionCents: value.jurisdiction === 'state'
    ? value.stateStandardDeduction
    : undefined,
  stateFlatRateBasisPoints: value.jurisdiction === 'state'
    ? value.stateFlatRate
    : undefined,
  stateCapitalGainsRateBasisPoints: value.jurisdiction === 'state'
    ? value.stateCapitalGainsRate
    : undefined,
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

export const stateTaxTreatmentOptions = [
  {
    label: 'Graduated brackets',
    value: 'graduated',
    description: 'Use a simplified bracket-style estimate with an optional standard deduction.',
  },
  {
    label: 'Flat income tax',
    value: 'flat',
    description: 'Apply one flat rate to taxable state income after the deduction.',
  },
  {
    label: 'Capital gains only',
    value: 'capital-gains-only',
    description: 'Ignore wage income and tax only preferential gains or dividends.',
  },
  {
    label: 'No income tax',
    value: 'no-income-tax',
    description: 'Use this for states with no state income tax.',
  },
  {
    label: 'Custom rate',
    value: 'custom',
    description: 'Store an override rate when the state needs a manual approximation.',
  },
] as const
