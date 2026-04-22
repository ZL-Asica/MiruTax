import { describe, expect, it } from 'vitest'

import { taxProfileSchema } from './tax-profile'

describe('taxProfileSchema', () => {
  it('normalizes state codes and accepts a valid payload', () => {
    const result = taxProfileSchema.parse({
      filingStatus: 'single',
      federalTaxResidence: 'ra',
      visaCategory: 'f1',
      homeState: 'il',
      workState: 'ga',
    })

    expect(result).toEqual({
      filingStatus: 'single',
      federalTaxResidence: 'ra',
      visaCategory: 'f1',
      homeState: 'IL',
      workState: 'GA',
    })
  })

  it('treats blank optional values as undefined', () => {
    const result = taxProfileSchema.parse({
      filingStatus: 'single',
      federalTaxResidence: 'us-citizen',
      visaCategory: '',
      homeState: '',
      workState: '  ',
    })

    expect(result.visaCategory).toBeUndefined()
    expect(result.homeState).toBeUndefined()
    expect(result.workState).toBeUndefined()
  })

  it('requires filing status and federal tax residence', () => {
    const result = taxProfileSchema.safeParse({
      filingStatus: '',
      federalTaxResidence: '',
      visaCategory: '',
      homeState: '',
      workState: '',
    })

    expect(result.success).toBe(false)
  })
})
