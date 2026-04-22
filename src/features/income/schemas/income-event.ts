import type { IncomeCategory, IncomeEntryType, IncomeEventFormValues } from '../types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'

import { z } from 'zod'

import { getResidencyStateDefaults } from '@/features/residency/lib/state-context'
import { incomeCategoryValues } from '@/shared/db/schema'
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

const optionalDateFieldSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .transform(value => (value === undefined ? undefined : parseDateInput(value)))

export const incomeEntryTypeValues = [
  'employment',
  'interest',
  'dividends',
  'capital-gains',
  'other-income',
] as const

export const incomeEntryTypeOptions: ReadonlyArray<{
  value: IncomeEntryType
  label: string
  description: string
}> = [
  {
    value: 'employment',
    label: 'Employment income',
    description: 'Gross wages, salary, assistantships, or other payroll income.',
  },
  {
    value: 'interest',
    label: 'Interest',
    description: 'Bank, brokerage, or tax-exempt interest income.',
  },
  {
    value: 'dividends',
    label: 'Dividends',
    description: 'Ordinary dividends with an optional qualified portion.',
  },
  {
    value: 'capital-gains',
    label: 'Capital gains',
    description: 'Sold investments with holding period derived from dates.',
  },
  {
    value: 'other-income',
    label: 'Other income',
    description: 'Any income that does not fit the main buckets yet.',
  },
] as const

export const incomeEntryFormSchema = z.object({
  entryType: z.enum(incomeEntryTypeValues),
  amount: amountFieldSchema,
  eventDate: z
    .string()
    .trim()
    .min(1, 'Choose the income date.')
    .transform(parseDateInput),
  acquiredDate: optionalDateFieldSchema,
  sourceState: z
    .string()
    .trim()
    .transform(value => (value === '' ? undefined : value))
    .pipe(optionalStateInputFieldSchema.optional()),
  taxExemptInterest: z.boolean(),
  qualifiedDividendAmount: optionalAmountFieldSchema,
  federalWithholding: optionalAmountFieldSchema,
  stateWithholding: optionalAmountFieldSchema,
  socialSecurityTax: optionalAmountFieldSchema,
  medicareTax: optionalAmountFieldSchema,
  overrideCalculatedTaxes: z.boolean(),
  isFicaExempt: z.boolean(),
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
}).superRefine((value, ctx) => {
  if (value.entryType === 'capital-gains' && value.acquiredDate === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Choose the acquisition date for the asset sale.',
      path: ['acquiredDate'],
    })
  }

  if (value.entryType === 'dividends' && value.qualifiedDividendAmount !== undefined && value.qualifiedDividendAmount > value.amount) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Qualified dividends cannot exceed the total dividend amount.',
      path: ['qualifiedDividendAmount'],
    })
  }
})

export const createIncomeEventInputSchema = z.object({
  category: z.enum(incomeCategoryValues),
  amountCents: z.number().int().positive(),
  eventDate: z.date(),
  acquiredDate: z.date().optional(),
  sourceState: optionalStateInputFieldSchema.optional(),
  qualifiedDividendAmountCents: z.number().int().nonnegative().optional(),
  federalWithholdingCents: z.number().int().nonnegative().optional(),
  stateWithholdingCents: z.number().int().nonnegative().optional(),
  socialSecurityTaxCents: z.number().int().nonnegative().optional(),
  medicareTaxCents: z.number().int().nonnegative().optional(),
  isFicaExempt: z.boolean().default(false),
  description: z.string().max(80).optional(),
  notes: z.string().max(240).optional(),
})

export type CreateIncomeEventInput = z.infer<typeof createIncomeEventInputSchema>
export type ParsedIncomeEventFormValues = z.infer<typeof incomeEntryFormSchema>

export function getDefaultFicaExemption(profile: TaxProfileRecord | null | undefined) {
  return profile?.isStudent === true
}

export function getIncomeEventNetAmountCents(input: {
  amountCents: number
  federalWithholdingCents?: number
  stateWithholdingCents?: number
  socialSecurityTaxCents?: number
  medicareTaxCents?: number
}) {
  return input.amountCents
    - (input.federalWithholdingCents ?? 0)
    - (input.stateWithholdingCents ?? 0)
    - (input.socialSecurityTaxCents ?? 0)
    - (input.medicareTaxCents ?? 0)
}

function getEstimatedFederalWithholdingRate(
  profile: TaxProfileRecord | null | undefined,
) {
  const filingStatus = profile?.filingStatus ?? 'single'
  const residence = profile?.federalTaxResidence ?? 'ra'

  const filingStatusBaseRates: Record<string, number> = {
    'single': 0.17,
    'married-joint': 0.12,
    'married-separate': 0.16,
    'head-of-household': 0.14,
    'qualifying-surviving-spouse': 0.12,
  }

  const residenceAdjustments: Record<string, number> = {
    'nra': 0.03,
    'ra': 0,
    'us-citizen': 0.01,
    'pr-resident': -0.03,
  }

  return (
    (filingStatusBaseRates[filingStatus] ?? filingStatusBaseRates.single)
    + (residenceAdjustments[residence] ?? 0)
  )
}

function getEstimatedStateWithholdingRate(sourceState?: string) {
  return sourceState !== undefined && sourceState.length > 0 ? 0.0475 : 0
}

export function deriveCapitalGainsCategory(
  acquiredDate: Date,
  eventDate: Date,
): Extract<IncomeCategory, 'short-term-capital-gains' | 'long-term-capital-gains'> {
  const holdingPeriodDays = Math.floor(
    (eventDate.getTime() - acquiredDate.getTime()) / (1000 * 60 * 60 * 24),
  )

  return holdingPeriodDays > 365
    ? 'long-term-capital-gains'
    : 'short-term-capital-gains'
}

export function getEmploymentTaxDefaults({
  amountCents,
  profile,
  sourceState,
  isFicaExempt,
}: {
  amountCents: number
  profile: TaxProfileRecord | null | undefined
  sourceState?: string
  isFicaExempt?: boolean
}) {
  const ficaExempt = isFicaExempt ?? getDefaultFicaExemption(profile)
  const federalWithholdingCents = Math.round(
    amountCents * getEstimatedFederalWithholdingRate(profile),
  )
  const stateWithholdingCents = Math.round(
    amountCents * getEstimatedStateWithholdingRate(sourceState),
  )

  return {
    federalWithholdingCents,
    stateWithholdingCents,
    socialSecurityTaxCents: ficaExempt ? 0 : Math.round(amountCents * 0.062),
    medicareTaxCents: ficaExempt ? 0 : Math.round(amountCents * 0.0145),
    isFicaExempt: ficaExempt,
  }
}

export function buildCreateIncomeEventInput({
  profile,
  values,
}: {
  profile: TaxProfileRecord | null | undefined
  values: ParsedIncomeEventFormValues
}): CreateIncomeEventInput {
  switch (values.entryType) {
    case 'employment': {
      const defaults = getEmploymentTaxDefaults({
        amountCents: values.amount,
        profile,
        sourceState: values.sourceState,
        isFicaExempt: values.isFicaExempt,
      })

      return {
        category: 'salary',
        amountCents: values.amount,
        eventDate: values.eventDate,
        sourceState: values.sourceState,
        federalWithholdingCents: values.overrideCalculatedTaxes
          ? values.federalWithholding
          : defaults.federalWithholdingCents,
        stateWithholdingCents: values.overrideCalculatedTaxes
          ? values.stateWithholding
          : defaults.stateWithholdingCents,
        socialSecurityTaxCents: values.overrideCalculatedTaxes
          ? values.socialSecurityTax
          : defaults.socialSecurityTaxCents,
        medicareTaxCents: values.overrideCalculatedTaxes
          ? values.medicareTax
          : defaults.medicareTaxCents,
        isFicaExempt: values.overrideCalculatedTaxes
          ? values.isFicaExempt
          : defaults.isFicaExempt,
        description: values.description,
        notes: values.notes,
      }
    }

    case 'interest':
      return {
        category: values.taxExemptInterest ? 'tax-exempt-interest' : 'interest',
        amountCents: values.amount,
        eventDate: values.eventDate,
        sourceState: values.sourceState,
        description: values.description,
        notes: values.notes,
        isFicaExempt: false,
      }

    case 'dividends':
      return {
        category:
          values.qualifiedDividendAmount !== undefined
          && values.qualifiedDividendAmount === values.amount
            ? 'qualified-dividends'
            : 'dividends',
        amountCents: values.amount,
        eventDate: values.eventDate,
        sourceState: values.sourceState,
        qualifiedDividendAmountCents: values.qualifiedDividendAmount,
        description: values.description,
        notes: values.notes,
        isFicaExempt: false,
      }

    case 'capital-gains':
      return {
        category: deriveCapitalGainsCategory(
          values.acquiredDate!,
          values.eventDate,
        ),
        amountCents: values.amount,
        eventDate: values.eventDate,
        acquiredDate: values.acquiredDate,
        sourceState: values.sourceState,
        description: values.description,
        notes: values.notes,
        isFicaExempt: false,
      }

    case 'other-income':
      return {
        category: 'other-income',
        amountCents: values.amount,
        eventDate: values.eventDate,
        sourceState: values.sourceState,
        description: values.description,
        notes: values.notes,
        isFicaExempt: false,
      }
  }
}

export function getIncomeEntryTypeForRecord(record: {
  category: IncomeCategory
}) {
  switch (record.category) {
    case 'salary':
    case 'bonus':
      return 'employment'
    case 'interest':
    case 'tax-exempt-interest':
      return 'interest'
    case 'dividends':
    case 'qualified-dividends':
      return 'dividends'
    case 'short-term-capital-gains':
    case 'long-term-capital-gains':
      return 'capital-gains'
    case 'other-income':
      return 'other-income'
  }
}

export function getIncomeEntryLabel(record: {
  category: IncomeCategory
  qualifiedDividendAmountCents?: number
  isFicaExempt?: boolean
}) {
  if (record.category === 'salary' || record.category === 'bonus') {
    return 'Employment income'
  }

  if (record.category === 'interest' || record.category === 'tax-exempt-interest') {
    return record.category === 'tax-exempt-interest'
      ? 'Tax-exempt interest'
      : 'Interest'
  }

  if (record.category === 'dividends' || record.category === 'qualified-dividends') {
    if (record.qualifiedDividendAmountCents !== undefined && record.qualifiedDividendAmountCents > 0) {
      return 'Dividends (with qualified portion)'
    }

    return 'Dividends'
  }

  if (record.category === 'short-term-capital-gains') {
    return 'Capital gains (short-term)'
  }

  if (record.category === 'long-term-capital-gains') {
    return 'Capital gains (long-term)'
  }

  return 'Other income'
}

export function getIncomeEntryDefaultValues({
  profile,
  residencyPeriods,
  taxYearNumber,
}: {
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  taxYearNumber: number
}): IncomeEventFormValues {
  const isFicaExempt = getDefaultFicaExemption(profile)

  return {
    entryType: 'employment',
    amount: '',
    eventDate: `${taxYearNumber}-01-01`,
    acquiredDate: `${taxYearNumber - 1}-01-01`,
    sourceState: getIncomeEntrySourceStateDefault({
      entryType: 'employment',
      residencyPeriods,
    }),
    taxExemptInterest: profile?.federalTaxResidence === 'nra',
    qualifiedDividendAmount: '',
    federalWithholding: '',
    stateWithholding: '',
    socialSecurityTax: '',
    medicareTax: '',
    overrideCalculatedTaxes: false,
    isFicaExempt,
    description: '',
    notes: '',
  }
}

export function getIncomeEntrySourceStateDefault({
  entryType,
  residencyPeriods,
}: {
  entryType: IncomeEntryType
  residencyPeriods: ResidencyPeriodRecord[]
}) {
  switch (entryType) {
    case 'interest':
    case 'dividends':
    case 'capital-gains':
      return ''
    case 'employment':
    case 'other-income':
      return getResidencyStateDefaults(residencyPeriods).sourceState ?? ''
  }
}

export function resolveIncomeEntrySourceStateOnTypeChange({
  currentSourceState,
  nextEntryType,
  previousEntryType,
  residencyPeriods,
}: {
  currentSourceState: string
  nextEntryType: IncomeEntryType
  previousEntryType: IncomeEntryType
  residencyPeriods: ResidencyPeriodRecord[]
}) {
  const previousDefaultSourceState = getIncomeEntrySourceStateDefault({
    entryType: previousEntryType,
    residencyPeriods,
  })

  if (
    currentSourceState.length === 0
    || currentSourceState === previousDefaultSourceState
  ) {
    return getIncomeEntrySourceStateDefault({
      entryType: nextEntryType,
      residencyPeriods,
    })
  }

  return currentSourceState
}

export function getIncomeEntryFormValuesFromRecord(record: {
  acquiredDate?: Date
  amountCents: number
  category: IncomeCategory
  description?: string
  eventDate: Date
  federalWithholdingCents?: number
  isFicaExempt: boolean
  medicareTaxCents?: number
  notes?: string
  qualifiedDividendAmountCents?: number
  socialSecurityTaxCents?: number
  sourceState?: string
  stateWithholdingCents?: number
}) {
  return {
    entryType: getIncomeEntryTypeForRecord(record),
    amount: formatMoneyInput(record.amountCents),
    eventDate: formatDateInput(record.eventDate),
    acquiredDate: record.acquiredDate === undefined ? '' : formatDateInput(record.acquiredDate),
    sourceState: record.sourceState ?? '',
    taxExemptInterest: record.category === 'tax-exempt-interest',
    qualifiedDividendAmount: record.qualifiedDividendAmountCents === undefined
      ? ''
      : formatMoneyInput(record.qualifiedDividendAmountCents),
    federalWithholding: record.federalWithholdingCents === undefined
      ? ''
      : formatMoneyInput(record.federalWithholdingCents),
    stateWithholding: record.stateWithholdingCents === undefined
      ? ''
      : formatMoneyInput(record.stateWithholdingCents),
    socialSecurityTax: record.socialSecurityTaxCents === undefined
      ? ''
      : formatMoneyInput(record.socialSecurityTaxCents),
    medicareTax: record.medicareTaxCents === undefined
      ? ''
      : formatMoneyInput(record.medicareTaxCents),
    overrideCalculatedTaxes: Boolean(
      record.federalWithholdingCents !== undefined
      || record.stateWithholdingCents !== undefined
      || record.socialSecurityTaxCents !== undefined
      || record.medicareTaxCents !== undefined,
    ),
    isFicaExempt: record.isFicaExempt,
    description: record.description ?? '',
    notes: record.notes ?? '',
  } satisfies IncomeEventFormValues
}

function formatDateInput(value: Date) {
  return value.toISOString().slice(0, 10)
}

function formatMoneyInput(value: number) {
  return (value / 100).toFixed(2)
}
