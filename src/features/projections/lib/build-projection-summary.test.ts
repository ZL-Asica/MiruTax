import { describe, expect, it } from 'vitest'

import { buildProjectionSummary } from './build-projection-summary'

describe('buildProjectionSummary', () => {
  it('builds a rough projection with explicit assumptions', () => {
    const result = buildProjectionSummary({
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
      },
      residencyPeriods: [
        {
          id: 'period-1',
          taxYearId: 'year-1',
          jurisdiction: 'state',
          status: 'resident',
          stateCode: 'IL',
          sourceStateCode: 'IL',
          stateTaxTreatment: 'flat',
          stateStandardDeductionCents: 500_00,
          stateFlatRateBasisPoints: 495,
          startDate: new Date('2025-01-01T12:00:00.000Z'),
          endDate: new Date('2025-12-31T12:00:00.000Z'),
          createdAt: new Date('2025-01-01T12:00:00.000Z'),
          updatedAt: new Date('2025-01-01T12:00:00.000Z'),
        },
      ],
      incomeEvents: [
        {
          id: 'income-1',
          taxYearId: 'year-1',
          category: 'salary',
          amountCents: 10_000_00,
          eventDate: new Date('2025-01-15T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2025-01-15T12:00:00.000Z'),
          updatedAt: new Date('2025-01-15T12:00:00.000Z'),
        },
        {
          id: 'income-2',
          taxYearId: 'year-1',
          category: 'tax-exempt-interest',
          amountCents: 500_00,
          eventDate: new Date('2025-02-01T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2025-02-01T12:00:00.000Z'),
          updatedAt: new Date('2025-02-01T12:00:00.000Z'),
        },
      ],
      taxPayments: [
        {
          id: 'payment-1',
          taxYearId: 'year-1',
          type: 'withholding',
          jurisdiction: 'federal',
          amountCents: 1_900_00,
          eventDate: new Date('2025-01-31T12:00:00.000Z'),
          createdAt: new Date('2025-01-31T12:00:00.000Z'),
          updatedAt: new Date('2025-01-31T12:00:00.000Z'),
        },
      ],
      taxAdjustments: [
        {
          id: 'adjustment-1',
          taxYearId: 'year-1',
          kind: 'deduction',
          amountCents: 1_000_00,
          eventDate: new Date('2025-03-01T12:00:00.000Z'),
          label: 'HSA deduction',
          createdAt: new Date('2025-03-01T12:00:00.000Z'),
          updatedAt: new Date('2025-03-01T12:00:00.000Z'),
        },
        {
          id: 'credit-1',
          taxYearId: 'year-1',
          kind: 'credit',
          amountCents: 250_00,
          eventDate: new Date('2025-04-01T12:00:00.000Z'),
          label: 'Manual credit',
          createdAt: new Date('2025-04-01T12:00:00.000Z'),
          updatedAt: new Date('2025-04-01T12:00:00.000Z'),
        },
      ],
    })

    expect(result.grossIncomeCents).toBe(10_500_00)
    expect(result.deductionsAndAdjustmentsCents).toBe(1_000_00)
    expect(result.creditsCents).toBe(250_00)
    expect(result.projectedFederalLiabilityCents).toBeGreaterThan(0)
    expect(result.projectedStateLiabilityCents).toBeGreaterThan(0)
    expect(result.assumptions.length).toBeGreaterThan(0)
  })

  it('uses a simplified preferential federal rate for qualified dividends', () => {
    const result = buildProjectionSummary({
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
      },
      residencyPeriods: [],
      incomeEvents: [
        {
          id: 'income-1',
          taxYearId: 'year-1',
          category: 'qualified-dividends',
          amountCents: 1_000_00,
          eventDate: new Date('2025-05-01T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2025-05-01T12:00:00.000Z'),
          updatedAt: new Date('2025-05-01T12:00:00.000Z'),
        },
      ],
      taxPayments: [],
      taxAdjustments: [],
    })

    expect(result.projectedFederalLiabilityCents).toBe(15000)
    expect(result.unsupportedItems).toEqual([])
  })

  it('returns a positive refund-or-due value when tracked payments and wage withholding exceed liability', () => {
    const result = buildProjectionSummary({
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
      },
      residencyPeriods: [],
      incomeEvents: [
        {
          id: 'income-1',
          taxYearId: 'year-1',
          category: 'salary',
          amountCents: 1_000_00,
          federalWithholdingCents: 300_00,
          eventDate: new Date('2025-01-10T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2025-01-10T12:00:00.000Z'),
          updatedAt: new Date('2025-01-10T12:00:00.000Z'),
        },
      ],
      taxPayments: [
        {
          id: 'payment-1',
          taxYearId: 'year-1',
          type: 'withholding',
          jurisdiction: 'federal',
          amountCents: 500_00,
          eventDate: new Date('2025-01-31T12:00:00.000Z'),
          createdAt: new Date('2025-01-31T12:00:00.000Z'),
          updatedAt: new Date('2025-01-31T12:00:00.000Z'),
        },
      ],
      taxAdjustments: [],
    })

    expect(result.projectedRefundOrDueCents).toBeGreaterThan(0)
    expect(result.federalPaymentsCents).toBe(80000)
  })
})
