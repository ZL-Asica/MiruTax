import { z } from 'zod'

import {
  federalTaxResidenceValues,
  filingStatusValues,
  visaCategoryValues,
} from '@/shared/db/schema'

export const stateCodeFieldSchema = z
  .string()
  .trim()
  .transform(value => value.toUpperCase())
  .refine(value => /^[A-Z]{2}$/.test(value), {
    message: 'Use a two-letter state or territory code.',
  })

const optionalStateSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .pipe(stateCodeFieldSchema.optional())

export const filingStatusFieldSchema = z
  .union([z.enum(filingStatusValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const federalTaxResidenceFieldSchema = z
  .union([z.enum(federalTaxResidenceValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const visaCategoryFieldSchema = z
  .union([z.enum(visaCategoryValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const stateInputFieldSchema = optionalStateSchema

export const taxProfileSchema = z.object({
  filingStatus: filingStatusFieldSchema,
  federalTaxResidence: federalTaxResidenceFieldSchema,
  visaCategory: visaCategoryFieldSchema,
  homeState: stateInputFieldSchema,
  workState: stateInputFieldSchema,
}).superRefine((value, ctx) => {
  if (value.filingStatus === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Choose a filing status assumption.',
      path: ['filingStatus'],
    })
  }

  if (value.federalTaxResidence === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Choose a federal tax residency assumption.',
      path: ['federalTaxResidence'],
    })
  }
})

export type TaxProfileInput = z.infer<typeof taxProfileSchema>

export const filingStatusOptions = [
  { label: 'Single', value: 'single' },
  { label: 'Married filing jointly', value: 'married-joint' },
  { label: 'Married filing separately', value: 'married-separate' },
  { label: 'Head of household', value: 'head-of-household' },
  {
    label: 'Qualifying surviving spouse',
    value: 'qualifying-surviving-spouse',
  },
] as const

export const federalTaxResidenceOptions = [
  { label: 'Nonresident alien (NRA)', value: 'nra' },
  { label: 'Resident alien (RA)', value: 'ra' },
  { label: 'U.S. citizen', value: 'us-citizen' },
  { label: 'Puerto Rico resident', value: 'pr-resident' },
] as const

export const visaCategoryOptions = [
  { label: 'No visa-specific override', value: 'none' },
  { label: 'F-1 / F-2', value: 'f1' },
  { label: 'J-1 / J-2', value: 'j1' },
  { label: 'H-1B / H-4', value: 'h1b' },
  { label: 'Other or mixed', value: 'other' },
] as const
