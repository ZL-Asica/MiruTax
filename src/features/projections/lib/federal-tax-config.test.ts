import { describe, expect, it } from 'vitest'

import {
  calculateFederalOrdinaryIncomeTaxCents,
  resolveFederalTaxYearConfiguration,
} from './federal-tax-config'

describe('federal tax config', () => {
  it('resolves exact supported years without fallback', () => {
    const result = resolveFederalTaxYearConfiguration(2025)

    expect(result.resolvedYear).toBe(2025)
    expect(result.usedFallback).toBe(false)
    expect(result.configuration.standardDeductionCents.single).toBe(15_750_00)
  })

  it('falls back to the nearest supported year when needed', () => {
    expect(resolveFederalTaxYearConfiguration(2023).resolvedYear).toBe(2024)
    expect(resolveFederalTaxYearConfiguration(2027).resolvedYear).toBe(2026)
  })

  it('calculates ordinary income tax from the configured brackets', () => {
    const result = calculateFederalOrdinaryIncomeTaxCents({
      filingStatus: 'single',
      taxableOrdinaryIncomeCents: 84_250_00,
      year: 2025,
    })

    expect(result).toBe(13_449_00)
  })
})
