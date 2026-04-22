import type { residencyJurisdictionValues } from '@/shared/db/schema'

export type ResidencyJurisdiction = (typeof residencyJurisdictionValues)[number]

export interface ResidencyPeriodRecord {
  id: string
  taxYearId: string
  jurisdiction: ResidencyJurisdiction
  status: string
  stateCode?: string
  startDate: Date
  endDate: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface ResidencyPeriodFormValues {
  jurisdiction: ResidencyJurisdiction
  status: string
  stateCode: string
  startDate: string
  endDate: string
  notes: string
}
