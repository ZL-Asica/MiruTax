import type { residencyJurisdictionValues, taxPaymentTypeValues } from '@/shared/db/schema'

export type TaxPaymentType = (typeof taxPaymentTypeValues)[number]
export type TaxPaymentJurisdiction = (typeof residencyJurisdictionValues)[number]

export interface TaxPaymentRecord {
  id: string
  taxYearId: string
  type: TaxPaymentType
  jurisdiction: TaxPaymentJurisdiction
  amountCents: number
  eventDate: Date
  stateCode?: string
  label?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface TaxPaymentFormValues {
  type: TaxPaymentType
  jurisdiction: TaxPaymentJurisdiction
  amount: string
  eventDate: string
  stateCode: string
  label: string
  notes: string
}
