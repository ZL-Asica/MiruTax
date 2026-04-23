import { describe, expect, it } from 'vitest'

import { createResidencyPeriodSchema } from './residency-period'

describe('createResidencyPeriodSchema', () => {
  it('normalizes a valid state residency period', () => {
    const result = createResidencyPeriodSchema.parse({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'il',
      sourceStateCode: '',
      startDate: '2025-01-01',
      endDate: '2025-06-30',
      stateTaxTreatment: 'flat',
      stateStandardDeduction: '2500',
      stateFlatRate: '4.95',
      stateCapitalGainsRate: '',
      notes: 'Moved after summer.',
    })

    expect(result).toMatchObject({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'IL',
      sourceStateCode: undefined,
      stateTaxTreatment: 'flat',
      stateStandardDeductionCents: 2500_00,
      stateFlatRateBasisPoints: 495,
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
      sourceStateCode: '',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      stateTaxTreatment: 'no-income-tax',
      stateStandardDeduction: '',
      stateFlatRate: '',
      stateCapitalGainsRate: '',
      notes: '',
    })

    expect(result.success).toBe(false)
  })

  it('requires a rate when the state row uses a flat treatment', () => {
    const result = createResidencyPeriodSchema.safeParse({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'CA',
      sourceStateCode: '',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      stateTaxTreatment: 'flat',
      stateStandardDeduction: '',
      stateFlatRate: '',
      stateCapitalGainsRate: '',
      notes: '',
    })

    expect(result.success).toBe(false)
  })

  it('allows blank state tax treatment on federal rows', () => {
    const result = createResidencyPeriodSchema.safeParse({
      jurisdiction: 'federal',
      status: 'ra',
      stateCode: '',
      sourceStateCode: '',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      stateTaxTreatment: '',
      stateStandardDeduction: '',
      stateFlatRate: '',
      stateCapitalGainsRate: '',
      notes: '',
    })

    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data.stateTaxTreatment).toBeUndefined()
    }
  })

  it('rejects invalid non-empty source states', () => {
    const result = createResidencyPeriodSchema.safeParse({
      jurisdiction: 'state',
      status: 'resident',
      stateCode: 'CA',
      sourceStateCode: 'not-a-state',
      startDate: '2025-01-01',
      endDate: '2025-12-31',
      stateTaxTreatment: 'no-income-tax',
      stateStandardDeduction: '',
      stateFlatRate: '',
      stateCapitalGainsRate: '',
      notes: '',
    })

    expect(result.success).toBe(false)
  })
})
