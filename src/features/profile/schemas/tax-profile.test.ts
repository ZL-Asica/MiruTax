import { describe, expect, it } from 'vitest'

import { stateCodeFieldSchema, taxProfileSchema } from './tax-profile'

describe('taxProfileSchema', () => {
  it('normalizes state names and derives resident status from the substantial presence test', () => {
    const result = taxProfileSchema.parse({
      filingStatus: 'single',
      citizenshipStatus: 'alien',
      hasGreenCard: false,
      visaCategory: 'f1',
      isStudent: true,
      substantialPresenceDaysCurrentYear: '183',
      substantialPresenceDaysPriorYear: '0',
      substantialPresenceDaysSecondPriorYear: '0',
      homeState: 'Illinois',
      workState: 'ga',
    })

    expect(result).toEqual({
      filingStatus: 'single',
      citizenshipStatus: 'alien',
      hasGreenCard: false,
      federalTaxResidence: 'ra',
      visaCategory: 'f1',
      isStudent: true,
      substantialPresenceDaysCurrentYear: 183,
      substantialPresenceDaysPriorYear: 0,
      substantialPresenceDaysSecondPriorYear: 0,
      homeState: 'IL',
      workState: 'GA',
    })
  })

  it('treats blank optional values as undefined', () => {
    const result = taxProfileSchema.parse({
      filingStatus: 'single',
      citizenshipStatus: 'us-citizen',
      hasGreenCard: false,
      visaCategory: '',
      isStudent: false,
      substantialPresenceDaysCurrentYear: '0',
      substantialPresenceDaysPriorYear: '0',
      substantialPresenceDaysSecondPriorYear: '0',
      homeState: '',
      workState: '  ',
    })

    expect(result.visaCategory).toBeUndefined()
    expect(result.homeState).toBeUndefined()
    expect(result.workState).toBeUndefined()
  })

  it('requires filing status and citizenship status', () => {
    const result = taxProfileSchema.safeParse({
      filingStatus: '',
      citizenshipStatus: '',
      hasGreenCard: false,
      visaCategory: '',
      isStudent: false,
      substantialPresenceDaysCurrentYear: '0',
      substantialPresenceDaysPriorYear: '0',
      substantialPresenceDaysSecondPriorYear: '0',
      homeState: '',
      workState: '',
    })

    expect(result.success).toBe(false)
  })

  it('accepts a raw state abbreviation or full name', () => {
    expect(stateCodeFieldSchema.parse('il')).toBe('IL')
    expect(stateCodeFieldSchema.parse('Illinois')).toBe('IL')
  })
})
