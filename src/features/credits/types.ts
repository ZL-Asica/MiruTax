import type {
  taxAdjustmentKindValues,
  taxAdjustmentStateScopeValues,
} from '@/shared/db/schema'

export type TaxAdjustmentKind = (typeof taxAdjustmentKindValues)[number]
export type TaxAdjustmentStateScope = (typeof taxAdjustmentStateScopeValues)[number]

export interface TaxAdjustmentRecord {
  id: string
  taxYearId: string
  kind: TaxAdjustmentKind
  amountCents: number
  eventDate: Date
  label: string
  appliesToFederal: boolean
  stateScope: TaxAdjustmentStateScope
  stateCode?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface TaxAdjustmentFormValues {
  kind: TaxAdjustmentKind
  amount: string
  eventDate: string
  label: string
  appliesToFederal: boolean
  stateScope: TaxAdjustmentStateScope
  stateCode: string
  notes: string
}
