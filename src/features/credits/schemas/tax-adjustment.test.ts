import { describe, expect, it } from 'vitest'

import { createTaxAdjustmentSchema } from './tax-adjustment'

describe('createTaxAdjustmentSchema', () => {
  it('normalizes a state-scoped adjustment with a specific state', () => {
    const result = createTaxAdjustmentSchema.parse({
      kind: 'credit',
      amount: '400',
      eventDate: '2025-10-15',
      label: 'California credit',
      appliesToFederal: false,
      stateScope: 'specific-state',
      stateCode: 'california',
      notes: '',
    })

    expect(result).toEqual({
      kind: 'credit',
      amountCents: 400_00,
      eventDate: new Date('2025-10-15T12:00:00.000Z'),
      label: 'California credit',
      appliesToFederal: false,
      stateScope: 'specific-state',
      stateCode: 'CA',
      notes: undefined,
    })
  })

  it('requires at least one jurisdiction target', () => {
    const result = createTaxAdjustmentSchema.safeParse({
      kind: 'deduction',
      amount: '100',
      eventDate: '2025-03-01',
      label: 'No target',
      appliesToFederal: false,
      stateScope: 'none',
      stateCode: '',
      notes: '',
    })

    expect(result.success).toBe(false)
  })
})
