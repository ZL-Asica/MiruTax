import { describe, expect, it } from 'vitest'

import {
  buildCreateIncomeEventInput,
  deriveCapitalGainsCategory,
  getDefaultFicaExemption,
  getEmploymentTaxDefaults,
  getIncomeEntryDefaultValues,
  getIncomeEntryFormValuesFromRecord,
  getIncomeEntrySourceStateDefault,
  getIncomeEventNetAmountCents,
  resolveIncomeEntrySourceStateOnTypeChange,
} from './income-event'

describe('income event helpers', () => {
  it('defaults FICA exemption for student taxpayers', () => {
    expect(getDefaultFicaExemption({
      federalTaxResidence: 'nra',
      isStudent: true,
      visaCategory: 'f1',
    })).toBe(true)

    expect(getDefaultFicaExemption({
      federalTaxResidence: 'ra',
      isStudent: true,
      visaCategory: 'none',
    })).toBe(true)

    expect(getDefaultFicaExemption({
      federalTaxResidence: 'nra',
      isStudent: false,
      visaCategory: 'f1',
    })).toBe(false)
  })

  it('derives short-term versus long-term capital gains from dates', () => {
    expect(deriveCapitalGainsCategory(
      new Date('2025-01-02T12:00:00.000Z'),
      new Date('2025-12-31T12:00:00.000Z'),
    )).toBe('short-term-capital-gains')

    expect(deriveCapitalGainsCategory(
      new Date('2024-01-01T12:00:00.000Z'),
      new Date('2025-02-01T12:00:00.000Z'),
    )).toBe('long-term-capital-gains')
  })

  it('calculates employment withholding defaults from profile and state context', () => {
    const result = getEmploymentTaxDefaults({
      amountCents: 2_000_00,
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
        visaCategory: 'none',
      },
      sourceState: 'IL',
      isFicaExempt: false,
    })

    expect(result.federalWithholdingCents).toBe(34000)
    expect(result.stateWithholdingCents).toBe(9500)
    expect(result.socialSecurityTaxCents).toBe(12400)
    expect(result.medicareTaxCents).toBe(2900)
    expect(result.isFicaExempt).toBe(false)
  })

  it('uses calculated payroll defaults unless the user overrides them', () => {
    const result = buildCreateIncomeEventInput({
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'ra',
        visaCategory: 'none',
      },
      values: {
        entryType: 'employment',
        amount: 2_000_00,
        eventDate: new Date('2025-01-15T12:00:00.000Z'),
        acquiredDate: undefined,
        sourceState: 'IL',
        taxExemptInterest: false,
        qualifiedDividendAmount: undefined,
        federalWithholding: 100_00,
        stateWithholding: 50_00,
        socialSecurityTax: 0,
        medicareTax: 0,
        overrideCalculatedTaxes: false,
        isFicaExempt: false,
        description: 'Payroll',
        notes: undefined,
      },
    })

    expect(result.category).toBe('salary')
    expect(result.federalWithholdingCents).toBe(34000)
    expect(result.stateWithholdingCents).toBe(9500)
    expect(result.socialSecurityTaxCents).toBe(12400)
    expect(result.medicareTaxCents).toBe(2900)
  })

  it('keeps explicit manual overrides for employment entries', () => {
    const result = buildCreateIncomeEventInput({
      profile: {
        filingStatus: 'single',
        federalTaxResidence: 'nra',
        visaCategory: 'f1',
      },
      values: {
        entryType: 'employment',
        amount: 2_000_00,
        eventDate: new Date('2025-01-15T12:00:00.000Z'),
        acquiredDate: undefined,
        sourceState: 'IL',
        taxExemptInterest: false,
        qualifiedDividendAmount: undefined,
        federalWithholding: 210_00,
        stateWithholding: 80_00,
        socialSecurityTax: 0,
        medicareTax: 0,
        overrideCalculatedTaxes: true,
        isFicaExempt: true,
        description: 'Payroll',
        notes: undefined,
      },
    })

    expect(result.federalWithholdingCents).toBe(21000)
    expect(result.stateWithholdingCents).toBe(8000)
    expect(result.socialSecurityTaxCents).toBe(0)
    expect(result.isFicaExempt).toBe(true)
  })

  it('maps combined interest, dividends, and capital gains into tax-aware records', () => {
    const interest = buildCreateIncomeEventInput({
      profile: {
        federalTaxResidence: 'nra',
      },
      values: {
        entryType: 'interest',
        amount: 500_00,
        eventDate: new Date('2025-03-01T12:00:00.000Z'),
        acquiredDate: undefined,
        sourceState: undefined,
        taxExemptInterest: true,
        qualifiedDividendAmount: undefined,
        federalWithholding: undefined,
        stateWithholding: undefined,
        socialSecurityTax: undefined,
        medicareTax: undefined,
        overrideCalculatedTaxes: false,
        isFicaExempt: false,
        description: 'Savings account',
        notes: undefined,
      },
    })

    const dividends = buildCreateIncomeEventInput({
      profile: null,
      values: {
        entryType: 'dividends',
        amount: 1_000_00,
        eventDate: new Date('2025-03-01T12:00:00.000Z'),
        acquiredDate: undefined,
        sourceState: undefined,
        taxExemptInterest: false,
        qualifiedDividendAmount: 300_00,
        federalWithholding: undefined,
        stateWithholding: undefined,
        socialSecurityTax: undefined,
        medicareTax: undefined,
        overrideCalculatedTaxes: false,
        isFicaExempt: false,
        description: 'Brokerage',
        notes: undefined,
      },
    })

    const gain = buildCreateIncomeEventInput({
      profile: null,
      values: {
        entryType: 'capital-gains',
        amount: 2_000_00,
        eventDate: new Date('2025-07-01T12:00:00.000Z'),
        acquiredDate: new Date('2023-05-01T12:00:00.000Z'),
        sourceState: undefined,
        taxExemptInterest: false,
        qualifiedDividendAmount: undefined,
        federalWithholding: undefined,
        stateWithholding: undefined,
        socialSecurityTax: undefined,
        medicareTax: undefined,
        overrideCalculatedTaxes: false,
        isFicaExempt: false,
        description: 'Stock sale',
        notes: undefined,
      },
    })

    expect(interest.category).toBe('tax-exempt-interest')
    expect(dividends.category).toBe('dividends')
    expect(dividends.qualifiedDividendAmountCents).toBe(30000)
    expect(gain.category).toBe('long-term-capital-gains')
  })

  it('reports the current net amount after withholding and FICA', () => {
    expect(getIncomeEventNetAmountCents({
      amountCents: 2_000_00,
      federalWithholdingCents: 340_00,
      stateWithholdingCents: 95_00,
      socialSecurityTaxCents: 124_00,
      medicareTaxCents: 29_00,
    })).toBe(1_412_00)
  })

  it('defaults the income source state from the latest residency row', () => {
    const result = getIncomeEntryDefaultValues({
      profile: {
        federalTaxResidence: 'ra',
        isStudent: true,
      },
      residencyPeriods: [
        {
          id: 'period-1',
          taxYearId: 'year-1',
          jurisdiction: 'state',
          status: 'resident',
          stateCode: 'IL',
          sourceStateCode: 'CA',
          startDate: new Date('2025-01-01T12:00:00.000Z'),
          endDate: new Date('2025-12-31T12:00:00.000Z'),
          createdAt: new Date('2025-01-01T12:00:00.000Z'),
          updatedAt: new Date('2025-01-01T12:00:00.000Z'),
        },
      ],
      taxYearNumber: 2025,
    })

    expect(result.sourceState).toBe('CA')
    expect(result.isFicaExempt).toBe(true)
  })

  it('defaults investment income source state to no-source while keeping residency defaults for other entries', () => {
    const residencyPeriods = [
      {
        id: 'period-1',
        taxYearId: 'year-1',
        jurisdiction: 'state',
        status: 'resident',
        stateCode: 'IL',
        sourceStateCode: 'CA',
        startDate: new Date('2025-01-01T12:00:00.000Z'),
        endDate: new Date('2025-12-31T12:00:00.000Z'),
        createdAt: new Date('2025-01-01T12:00:00.000Z'),
        updatedAt: new Date('2025-01-01T12:00:00.000Z'),
      },
    ] as const

    expect(getIncomeEntrySourceStateDefault({
      entryType: 'employment',
      residencyPeriods: [...residencyPeriods],
    })).toBe('CA')
    expect(getIncomeEntrySourceStateDefault({
      entryType: 'other-income',
      residencyPeriods: [...residencyPeriods],
    })).toBe('CA')
    expect(getIncomeEntrySourceStateDefault({
      entryType: 'interest',
      residencyPeriods: [...residencyPeriods],
    })).toBe('')
    expect(getIncomeEntrySourceStateDefault({
      entryType: 'dividends',
      residencyPeriods: [...residencyPeriods],
    })).toBe('')
    expect(getIncomeEntrySourceStateDefault({
      entryType: 'capital-gains',
      residencyPeriods: [...residencyPeriods],
    })).toBe('')
  })

  it('only rewrites source state on type change when the current value still matches the prior default', () => {
    const residencyPeriods = [
      {
        id: 'period-1',
        taxYearId: 'year-1',
        jurisdiction: 'state',
        status: 'resident',
        stateCode: 'IL',
        sourceStateCode: 'CA',
        startDate: new Date('2025-01-01T12:00:00.000Z'),
        endDate: new Date('2025-12-31T12:00:00.000Z'),
        createdAt: new Date('2025-01-01T12:00:00.000Z'),
        updatedAt: new Date('2025-01-01T12:00:00.000Z'),
      },
    ] as const

    expect(resolveIncomeEntrySourceStateOnTypeChange({
      currentSourceState: 'CA',
      nextEntryType: 'interest',
      previousEntryType: 'employment',
      residencyPeriods: [...residencyPeriods],
    })).toBe('')

    expect(resolveIncomeEntrySourceStateOnTypeChange({
      currentSourceState: '',
      nextEntryType: 'employment',
      previousEntryType: 'interest',
      residencyPeriods: [...residencyPeriods],
    })).toBe('CA')

    expect(resolveIncomeEntrySourceStateOnTypeChange({
      currentSourceState: 'NY',
      nextEntryType: 'interest',
      previousEntryType: 'employment',
      residencyPeriods: [...residencyPeriods],
    })).toBe('NY')
  })

  it('hydrates edit-mode form values from an existing income record', () => {
    const result = getIncomeEntryFormValuesFromRecord({
      amountCents: 2_000_00,
      category: 'salary',
      eventDate: new Date('2025-01-15T12:00:00.000Z'),
      sourceState: 'IL',
      federalWithholdingCents: 210_00,
      stateWithholdingCents: 80_00,
      socialSecurityTaxCents: 0,
      medicareTaxCents: 0,
      isFicaExempt: true,
      description: 'Payroll',
      notes: 'Edited entry',
    })

    expect(result).toMatchObject({
      entryType: 'employment',
      amount: '2000.00',
      sourceState: 'IL',
      overrideCalculatedTaxes: true,
      isFicaExempt: true,
      federalWithholding: '210.00',
      notes: 'Edited entry',
    })
  })
})
