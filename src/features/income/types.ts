import type { incomeCategoryValues } from '@/shared/db/schema'

export type IncomeCategory = (typeof incomeCategoryValues)[number]

export interface IncomeEventRecord {
  id: string
  taxYearId: string
  category: IncomeCategory
  amountCents: number
  eventDate: Date
  acquiredDate?: Date
  sourceState?: string
  qualifiedDividendAmountCents?: number
  federalWithholdingCents?: number
  stateWithholdingCents?: number
  socialSecurityTaxCents?: number
  medicareTaxCents?: number
  isFicaExempt: boolean
  description?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export type IncomeEntryType
  = | 'employment'
    | 'interest'
    | 'dividends'
    | 'capital-gains'
    | 'other-income'

export interface IncomeEventFormValues {
  entryType: IncomeEntryType
  amount: string
  eventDate: string
  acquiredDate: string
  sourceState: string
  taxExemptInterest: boolean
  qualifiedDividendAmount: string
  federalWithholding: string
  stateWithholding: string
  socialSecurityTax: string
  medicareTax: string
  overrideCalculatedTaxes: boolean
  isFicaExempt: boolean
  description: string
  notes: string
}
