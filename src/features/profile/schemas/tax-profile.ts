import { z } from 'zod'

import {
  citizenshipStatusValues,
  federalTaxResidenceValues,
  filingStatusValues,
  visaCategoryValues,
} from '@/shared/db/schema'
import { normalizeStateInput } from '@/shared/lib/us-state-options'
import { deriveFederalTaxResidence } from '../lib/federal-tax-residence'

export const stateCodeFieldSchema = z
  .string()
  .trim()
  .transform(value => normalizeStateInput(value))
  .refine((value): value is string => value !== undefined, {
    message: 'Use a U.S. state or territory abbreviation or full name.',
  })

const optionalStateSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .transform(value => (value === undefined ? undefined : normalizeStateInput(value)))
  .refine(value => value === undefined || typeof value === 'string', {
    message: 'Use a U.S. state or territory abbreviation or full name.',
  })

export const filingStatusFieldSchema = z
  .union([z.enum(filingStatusValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const citizenshipStatusFieldSchema = z
  .union([z.enum(citizenshipStatusValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const federalTaxResidenceFieldSchema = z
  .union([z.enum(federalTaxResidenceValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

export const visaCategoryFieldSchema = z
  .union([z.enum(visaCategoryValues), z.literal('')])
  .transform(value => (value === '' ? undefined : value))

const substantialPresenceDaysFieldSchema = z
  .string()
  .trim()
  .refine(value => /^\d+$/.test(value), {
    message: 'Enter a whole number of countable U.S. presence days.',
  })
  .transform(value => Number.parseInt(value, 10))
  .refine(value => value >= 0 && value <= 366, {
    message: 'Use a value between 0 and 366 days.',
  })

export const stateInputFieldSchema = optionalStateSchema

export const taxProfileSchema = z.object({
  filingStatus: filingStatusFieldSchema,
  citizenshipStatus: citizenshipStatusFieldSchema,
  hasGreenCard: z.boolean(),
  visaCategory: visaCategoryFieldSchema,
  isStudent: z.boolean(),
  substantialPresenceDaysCurrentYear: substantialPresenceDaysFieldSchema,
  substantialPresenceDaysPriorYear: substantialPresenceDaysFieldSchema,
  substantialPresenceDaysSecondPriorYear: substantialPresenceDaysFieldSchema,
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

  if (value.citizenshipStatus === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Choose a citizenship or territory status.',
      path: ['citizenshipStatus'],
    })
  }
}).transform((value) => {
  const federalTaxResidence = deriveFederalTaxResidence({
    citizenshipStatus: value.citizenshipStatus,
    hasGreenCard: value.hasGreenCard,
    daysCurrentYear: value.substantialPresenceDaysCurrentYear,
    daysPriorYear: value.substantialPresenceDaysPriorYear,
    daysSecondPriorYear: value.substantialPresenceDaysSecondPriorYear,
  })

  return {
    ...value,
    federalTaxResidence,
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

export const citizenshipStatusOptions = [
  { label: 'Non-U.S. person', value: 'alien' },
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
