import { describe, expect, it } from 'vitest'

import { createResidencyPeriodSchema } from './residency-period'

describe('createResidencyPeriodSchema', () => {
  it('normalizes a valid state residency period', () => {
    const result = createResidencyPeriodSchema.parse({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'il',
      startDate: '2025-01-01',
      endDate: '2025-06-30',
      notes: 'Moved after summer.',
    })

    expect(result).toMatchObject({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'IL',
      notes: 'Moved after summer.',
    })
    expect(result.startDate.toISOString()).toContain('2025-01-01')
    expect(result.endDate.toISOString()).toContain('2025-06-30')
  })

  it('requires a state code for state residency periods', () => {
    const result = createResidencyPeriodSchema.safeParse({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: '',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      notes: '',
    })

    expect(result.success).toBe(false)
  })
})
