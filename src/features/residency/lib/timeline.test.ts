import { describe, expect, it } from 'vitest'

import { getTimelineWarnings } from './timeline'

describe('getTimelineWarnings', () => {
  it('reports overlapping periods within the same jurisdiction bucket', () => {
    const warnings = getTimelineWarnings([
      {
        id: 'period-1',
        taxYearId: 'year-1',
        jurisdiction: 'federal',
        status: 'ra',
        startDate: new Date('2025-01-01T12:00:00.000Z'),
        endDate: new Date('2025-06-30T12:00:00.000Z'),
        createdAt: new Date('2025-01-01T12:00:00.000Z'),
        updatedAt: new Date('2025-01-01T12:00:00.000Z'),
      },
      {
        id: 'period-2',
        taxYearId: 'year-1',
        jurisdiction: 'federal',
        status: 'us-citizen',
        startDate: new Date('2025-06-15T12:00:00.000Z'),
        endDate: new Date('2025-12-31T12:00:00.000Z'),
        createdAt: new Date('2025-06-15T12:00:00.000Z'),
        updatedAt: new Date('2025-06-15T12:00:00.000Z'),
      },
    ])

    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('overlap')
  })

  it('reports gaps between state periods for the same state', () => {
    const warnings = getTimelineWarnings([
      {
        id: 'period-1',
        taxYearId: 'year-1',
        jurisdiction: 'state',
        status: 'resident',
        stateCode: 'IL',
        startDate: new Date('2025-01-01T12:00:00.000Z'),
        endDate: new Date('2025-03-31T12:00:00.000Z'),
        createdAt: new Date('2025-01-01T12:00:00.000Z'),
        updatedAt: new Date('2025-01-01T12:00:00.000Z'),
      },
      {
        id: 'period-2',
        taxYearId: 'year-1',
        jurisdiction: 'state',
        status: 'resident',
        stateCode: 'IL',
        startDate: new Date('2025-04-15T12:00:00.000Z'),
        endDate: new Date('2025-12-31T12:00:00.000Z'),
        createdAt: new Date('2025-04-15T12:00:00.000Z'),
        updatedAt: new Date('2025-04-15T12:00:00.000Z'),
      },
    ])

    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('gap')
  })
})
