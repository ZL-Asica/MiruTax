import type {
  federalTaxResidenceValues,
  filingStatusValues,
  visaCategoryValues,
} from '@/shared/db/schema'

export type FilingStatus = (typeof filingStatusValues)[number]
export type FederalTaxResidence = (typeof federalTaxResidenceValues)[number]
export type VisaCategory = (typeof visaCategoryValues)[number]

export interface TaxProfileRecord {
  filingStatus?: FilingStatus
  federalTaxResidence?: FederalTaxResidence
  visaCategory?: VisaCategory
  homeState?: string
  workState?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface TaxProfileFormValues {
  filingStatus: FilingStatus | ''
  federalTaxResidence: FederalTaxResidence | ''
  visaCategory: VisaCategory | ''
  homeState: string
  workState: string
}
