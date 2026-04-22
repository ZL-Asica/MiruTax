import type { incomeCategoryValues } from '@/shared/db/schema'

export type IncomeCategory = (typeof incomeCategoryValues)[number]

export interface IncomeEventRecord {
  id: string
  taxYearId: string
  category: IncomeCategory
  amountCents: number
  eventDate: Date
  sourceState?: string
  description?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface IncomeEventFormValues {
  category: IncomeCategory
  amount: string
  eventDate: string
  sourceState: string
  description: string
  notes: string
}
