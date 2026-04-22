import type { residencyJurisdictionValues, stateTaxTreatmentValues } from '@/shared/db/schema'

export type ResidencyJurisdiction = (typeof residencyJurisdictionValues)[number]
export type StateTaxTreatment = (typeof stateTaxTreatmentValues)[number]

export interface ResidencyPeriodRecord {
  id: string
  taxYearId: string
  jurisdiction: ResidencyJurisdiction
  status: string
  stateCode?: string
  sourceStateCode?: string
  startDate: Date
  endDate: Date
  stateTaxTreatment?: StateTaxTreatment
  stateStandardDeductionCents?: number
  stateFlatRateBasisPoints?: number
  stateCapitalGainsRateBasisPoints?: number
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface ResidencyPeriodFormValues {
  jurisdiction: ResidencyJurisdiction
  status: string
  stateCode: string
  sourceStateCode: string
  startDate: string
  endDate: string
  stateTaxTreatment: StateTaxTreatment | ''
  stateStandardDeduction: string
  stateFlatRate: string
  stateCapitalGainsRate: string
  notes: string
}
