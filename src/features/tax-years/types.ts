export interface TaxYearRecord {
  id: string
  year: number
  label: string | null
  status: 'active' | 'planning' | 'archived' | 'filed'
  createdAt: Date
  updatedAt: Date
}
