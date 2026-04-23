import { describe, expect, it } from 'vitest'

import {
  applyTaxYearMetrics,
  createTaxYearWorkspaceRecord,
  getTaxYearEntryCount,
} from './tax-year-records'

describe('taxYearRecords helpers', () => {
  it('applies aggregated metrics to each tax year record', () => {
    const result = applyTaxYearMetrics(
      [
        {
          id: 'year-1',
          year: 2025,
          label: '2025 Tax Year',
          status: 'planning',
          createdAt: new Date('2025-01-01T00:00:00.000Z'),
          updatedAt: new Date('2025-01-15T00:00:00.000Z'),
        },
        {
          id: 'year-2',
          year: 2024,
          label: '2024 Tax Year',
          status: 'active',
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-15T00:00:00.000Z'),
        },
      ],
      {
        profileRows: [
          { taxYearId: 'year-1', isReady: true },
        ],
        residencyRows: [
          { taxYearId: 'year-1', count: 2 },
        ],
        incomeRows: [
          { taxYearId: 'year-1', count: 3 },
          { taxYearId: 'year-2', count: 1 },
        ],
        paymentRows: [
          { taxYearId: 'year-2', count: 4 },
        ],
        adjustmentRows: [],
      },
    )

    expect(result[0]).toMatchObject({
      id: 'year-1',
      profileReady: true,
      residencyCount: 2,
      incomeCount: 3,
      paymentCount: 0,
      adjustmentCount: 0,
    })
    expect(result[1]).toMatchObject({
      id: 'year-2',
      profileReady: false,
      residencyCount: 0,
      incomeCount: 1,
      paymentCount: 4,
      adjustmentCount: 0,
    })
  })

  it('creates a new workspace record with zeroed counts', () => {
    const result = createTaxYearWorkspaceRecord({
      id: 'year-1',
      year: 2026,
      label: '2026 Tax Year',
      status: 'planning',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    })

    expect(result).toMatchObject({
      profileReady: false,
      residencyCount: 0,
      incomeCount: 0,
      paymentCount: 0,
      adjustmentCount: 0,
    })
  })

  it('adds entry counts across all year-owned sections', () => {
    expect(getTaxYearEntryCount({
      id: 'year-1',
      year: 2026,
      label: '2026 Tax Year',
      status: 'planning',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      profileReady: false,
      residencyCount: 2,
      incomeCount: 4,
      paymentCount: 3,
      adjustmentCount: 1,
    })).toBe(10)
  })
})
