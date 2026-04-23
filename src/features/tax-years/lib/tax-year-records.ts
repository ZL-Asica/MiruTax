import type { TaxYearRecord } from '../types'

interface TaxYearBaseRecord {
  id: string
  year: number
  label: string | null
  status: TaxYearRecord['status']
  createdAt: Date
  updatedAt: Date
}

interface TaxYearMetricRow {
  taxYearId: string
  count: number
}

interface TaxYearProfileReadyRow {
  taxYearId: string
  isReady: boolean
}

interface TaxYearMetricBuckets {
  profileRows: TaxYearProfileReadyRow[]
  residencyRows: TaxYearMetricRow[]
  incomeRows: TaxYearMetricRow[]
  paymentRows: TaxYearMetricRow[]
  adjustmentRows: TaxYearMetricRow[]
}

function toCountMap(rows: TaxYearMetricRow[]) {
  return new Map(rows.map(row => [row.taxYearId, row.count]))
}

export function applyTaxYearMetrics(
  records: TaxYearBaseRecord[],
  {
    profileRows,
    residencyRows,
    incomeRows,
    paymentRows,
    adjustmentRows,
  }: TaxYearMetricBuckets,
): TaxYearRecord[] {
  const readinessByYear = new Map(
    profileRows.map(row => [row.taxYearId, row.isReady]),
  )
  const residencyCountByYear = toCountMap(residencyRows)
  const incomeCountByYear = toCountMap(incomeRows)
  const paymentCountByYear = toCountMap(paymentRows)
  const adjustmentCountByYear = toCountMap(adjustmentRows)

  return records.map(record => ({
    ...record,
    profileReady: readinessByYear.get(record.id) ?? false,
    residencyCount: residencyCountByYear.get(record.id) ?? 0,
    incomeCount: incomeCountByYear.get(record.id) ?? 0,
    paymentCount: paymentCountByYear.get(record.id) ?? 0,
    adjustmentCount: adjustmentCountByYear.get(record.id) ?? 0,
  }))
}

export function createTaxYearWorkspaceRecord(
  record: TaxYearBaseRecord,
): TaxYearRecord {
  return {
    ...record,
    profileReady: false,
    residencyCount: 0,
    incomeCount: 0,
    paymentCount: 0,
    adjustmentCount: 0,
  }
}

export function getTaxYearEntryCount(record: TaxYearRecord) {
  return (
    record.residencyCount
    + record.incomeCount
    + record.paymentCount
    + record.adjustmentCount
  )
}
