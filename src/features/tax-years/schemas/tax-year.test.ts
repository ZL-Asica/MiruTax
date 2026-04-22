import { describe, expect, it } from 'vitest'

import { createTaxYearSchema } from './tax-year'

describe('createTaxYearSchema', () => {
  it('accepts a valid year payload', () => {
    const result = createTaxYearSchema.parse({
      year: '2025',
      label: '2025 Tax Year',
    })

    expect(result).toEqual({
      year: 2025,
      label: '2025 Tax Year',
    })
  })

  it('normalizes an empty label to undefined', () => {
    const result = createTaxYearSchema.parse({
      year: 2026,
      label: '   ',
    })

    expect(result.label).toBeUndefined()
  })

  it('rejects years outside the supported planning range', () => {
    const result = createTaxYearSchema.safeParse({
      year: 1999,
    })

    expect(result.success).toBe(false)
  })
})
