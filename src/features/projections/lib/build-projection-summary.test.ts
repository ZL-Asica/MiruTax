import { describe, expect, it } from 'vitest'

import { buildProjectionSummary } from './build-projection-summary'

describe('buildProjectionSummary', () => {
  it('uses hard-coded federal brackets and standard deductions for the selected tax year', () => {
    const result = buildProjectionSummary({
      taxYearNumber: 2025,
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
          amountCents: 100_000_00,
          eventDate: new Date('2025-05-01T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2025-05-01T12:00:00.000Z'),
          updatedAt: new Date('2025-05-01T12:00:00.000Z'),
        },
      ],
      taxPayments: [],
      taxAdjustments: [],
    })

    expect(result.projectedFederalLiabilityCents).toBe(13_449_00)
    expect(result.assumptions[0]).toContain('2025 IRS ordinary tax brackets')
    expect(result.federalBreakdown).toMatchObject({
      methodLabel: expect.stringContaining('2025 IRS brackets'),
      grossIncomeCents: 100_000_00,
      standardDeductionCents: 15_750_00,
      taxableIncomeCents: 84_250_00,
      ordinaryIncomeCents: 84_250_00,
      grossLiabilityCents: 13_449_00,
      refundOrDueCents: -13_449_00,
    })
  })

  it('splits state estimates by state code and respects scoped adjustments', () => {
    const result = buildProjectionSummary({
      taxYearNumber: 2025,
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
      },
      residencyPeriods: [
        {
          id: 'il-period',
          taxYearId: 'year-1',
          jurisdiction: 'state',
          status: 'resident',
          stateCode: 'IL',
          sourceStateCode: 'IL',
          stateTaxTreatment: 'flat',
          stateStandardDeductionCents: 1_000_00,
          stateFlatRateBasisPoints: 495,
          startDate: new Date('2025-01-01T12:00:00.000Z'),
          endDate: new Date('2025-06-30T12:00:00.000Z'),
          createdAt: new Date('2025-01-01T12:00:00.000Z'),
          updatedAt: new Date('2025-01-01T12:00:00.000Z'),
        },
        {
          id: 'ca-period',
          taxYearId: 'year-1',
          jurisdiction: 'state',
          status: 'resident',
          stateCode: 'CA',
          sourceStateCode: 'CA',
          stateTaxTreatment: 'flat',
          stateStandardDeductionCents: 2_000_00,
          stateFlatRateBasisPoints: 500,
          startDate: new Date('2025-07-01T12:00:00.000Z'),
          endDate: new Date('2025-12-31T12:00:00.000Z'),
          createdAt: new Date('2025-07-01T12:00:00.000Z'),
          updatedAt: new Date('2025-07-01T12:00:00.000Z'),
        },
      ],
      incomeEvents: [
        {
          id: 'income-il',
          taxYearId: 'year-1',
          category: 'salary',
          amountCents: 50_000_00,
          eventDate: new Date('2025-03-01T12:00:00.000Z'),
          sourceState: 'IL',
          stateWithholdingCents: 1_500_00,
          isFicaExempt: false,
          createdAt: new Date('2025-03-01T12:00:00.000Z'),
          updatedAt: new Date('2025-03-01T12:00:00.000Z'),
        },
        {
          id: 'income-ca',
          taxYearId: 'year-1',
          category: 'salary',
          amountCents: 60_000_00,
          eventDate: new Date('2025-09-01T12:00:00.000Z'),
          sourceState: 'CA',
          stateWithholdingCents: 2_000_00,
          isFicaExempt: false,
          createdAt: new Date('2025-09-01T12:00:00.000Z'),
          updatedAt: new Date('2025-09-01T12:00:00.000Z'),
        },
      ],
      taxPayments: [
        {
          id: 'payment-ca',
          taxYearId: 'year-1',
          type: 'estimated-payment',
          jurisdiction: 'state',
          stateCode: 'CA',
          amountCents: 500_00,
          eventDate: new Date('2025-10-01T12:00:00.000Z'),
          createdAt: new Date('2025-10-01T12:00:00.000Z'),
          updatedAt: new Date('2025-10-01T12:00:00.000Z'),
        },
      ],
      taxAdjustments: [
        {
          id: 'federal-deduction',
          taxYearId: 'year-1',
          kind: 'deduction',
          amountCents: 1_000_00,
          eventDate: new Date('2025-03-15T12:00:00.000Z'),
          label: 'Federal-only deduction',
          appliesToFederal: true,
          stateScope: 'none',
          createdAt: new Date('2025-03-15T12:00:00.000Z'),
          updatedAt: new Date('2025-03-15T12:00:00.000Z'),
        },
        {
          id: 'ca-credit',
          taxYearId: 'year-1',
          kind: 'credit',
          amountCents: 400_00,
          eventDate: new Date('2025-10-15T12:00:00.000Z'),
          label: 'CA credit',
          appliesToFederal: false,
          stateScope: 'specific-state',
          stateCode: 'CA',
          createdAt: new Date('2025-10-15T12:00:00.000Z'),
          updatedAt: new Date('2025-10-15T12:00:00.000Z'),
        },
      ],
    })

    expect(result.stateSummaries).toEqual([
      expect.objectContaining({
        stateCode: 'CA',
        liabilityCents: 2_500_00,
        paymentsCents: 2_500_00,
        refundOrDueCents: 0,
        creditsCents: 400_00,
        breakdown: expect.objectContaining({
          methodLabel: 'Flat 5.00% rate',
          grossIncomeCents: 60_000_00,
          deductionsAndAdjustmentsCents: 0,
          standardDeductionCents: 2_000_00,
          taxableIncomeCents: 58_000_00,
          grossLiabilityCents: 2_900_00,
          creditsCents: 400_00,
          paymentsCents: 2_500_00,
          refundOrDueCents: 0,
        }),
      }),
      expect.objectContaining({
        stateCode: 'IL',
        liabilityCents: 2_425_50,
        paymentsCents: 1_500_00,
        refundOrDueCents: -925_50,
        breakdown: expect.objectContaining({
          methodLabel: 'Flat 4.95% rate',
          grossIncomeCents: 50_000_00,
          standardDeductionCents: 1_000_00,
          taxableIncomeCents: 49_000_00,
          grossLiabilityCents: 2_425_50,
          paymentsCents: 1_500_00,
          refundOrDueCents: -925_50,
        }),
      }),
    ])
    expect(result.projectedStateLiabilityCents).toBe(4_925_50)
    expect(result.statePaymentsCents).toBe(4_000_00)
  })

  it('uses a supported-year fallback when a newer tax year exists than the hard-coded federal tables', () => {
    const result = buildProjectionSummary({
      taxYearNumber: 2027,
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
          amountCents: 10_000_00,
          eventDate: new Date('2027-01-15T12:00:00.000Z'),
          isFicaExempt: false,
          createdAt: new Date('2027-01-15T12:00:00.000Z'),
          updatedAt: new Date('2027-01-15T12:00:00.000Z'),
        },
      ],
      taxPayments: [],
      taxAdjustments: [],
    })

    expect(result.unsupportedItems).toContain(
      'Tax year 2027 is using 2026 federal brackets and standard deductions until exact tables are added.',
    )
  })
})
