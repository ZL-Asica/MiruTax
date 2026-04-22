import type { taxAdjustmentKindValues } from '@/shared/db/schema'

export type TaxAdjustmentKind = (typeof taxAdjustmentKindValues)[number]

export interface TaxAdjustmentRecord {
  id: string
  taxYearId: string
  kind: TaxAdjustmentKind
  amountCents: number
  eventDate: Date
  label: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface TaxAdjustmentFormValues {
  kind: TaxAdjustmentKind
  amount: string
  eventDate: string
  label: string
  notes: string
}
