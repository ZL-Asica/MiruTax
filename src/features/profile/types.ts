import type {
  citizenshipStatusValues,
  federalTaxResidenceValues,
  filingStatusValues,
  visaCategoryValues,
} from '@/shared/db/schema'

export type FilingStatus = (typeof filingStatusValues)[number]
export type CitizenshipStatus = (typeof citizenshipStatusValues)[number]
export type FederalTaxResidence = (typeof federalTaxResidenceValues)[number]
export type VisaCategory = (typeof visaCategoryValues)[number]

export interface TaxProfileRecord {
  filingStatus?: FilingStatus
  citizenshipStatus?: CitizenshipStatus
  federalTaxResidence?: FederalTaxResidence
  hasGreenCard?: boolean
  visaCategory?: VisaCategory
  isStudent?: boolean
  substantialPresenceDaysCurrentYear?: number
  substantialPresenceDaysPriorYear?: number
  substantialPresenceDaysSecondPriorYear?: number
  homeState?: string
  workState?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface TaxProfileFormValues {
  filingStatus: FilingStatus | ''
  citizenshipStatus: CitizenshipStatus | ''
  hasGreenCard: boolean
  visaCategory: VisaCategory | ''
  isStudent: boolean
  substantialPresenceDaysCurrentYear: string
  substantialPresenceDaysPriorYear: string
  substantialPresenceDaysSecondPriorYear: string
  homeState: string
  workState: string
}
