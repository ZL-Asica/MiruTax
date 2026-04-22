import type { FilingStatus } from '@/features/profile/types'

interface FederalTaxBracket {
  rate: number
  upperBoundCents?: number
}

interface FederalTaxYearConfig {
  standardDeductionCents: Record<FilingStatus, number>
  ordinaryIncomeBrackets: Record<FilingStatus, FederalTaxBracket[]>
}

const federalTaxConfigurations: Record<number, FederalTaxYearConfig> = {
  2024: {
    standardDeductionCents: {
      'single': 14_600_00,
      'married-joint': 29_200_00,
      'married-separate': 14_600_00,
      'head-of-household': 21_900_00,
      'qualifying-surviving-spouse': 29_200_00,
    },
    ordinaryIncomeBrackets: {
      'single': [
        { upperBoundCents: 11_600_00, rate: 0.10 },
        { upperBoundCents: 47_150_00, rate: 0.12 },
        { upperBoundCents: 100_525_00, rate: 0.22 },
        { upperBoundCents: 191_950_00, rate: 0.24 },
        { upperBoundCents: 243_725_00, rate: 0.32 },
        { upperBoundCents: 609_350_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-joint': [
        { upperBoundCents: 23_200_00, rate: 0.10 },
        { upperBoundCents: 94_300_00, rate: 0.12 },
        { upperBoundCents: 201_050_00, rate: 0.22 },
        { upperBoundCents: 383_900_00, rate: 0.24 },
        { upperBoundCents: 487_450_00, rate: 0.32 },
        { upperBoundCents: 731_200_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-separate': [
        { upperBoundCents: 11_600_00, rate: 0.10 },
        { upperBoundCents: 47_150_00, rate: 0.12 },
        { upperBoundCents: 100_525_00, rate: 0.22 },
        { upperBoundCents: 191_950_00, rate: 0.24 },
        { upperBoundCents: 243_725_00, rate: 0.32 },
        { upperBoundCents: 365_600_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'head-of-household': [
        { upperBoundCents: 16_550_00, rate: 0.10 },
        { upperBoundCents: 63_100_00, rate: 0.12 },
        { upperBoundCents: 100_500_00, rate: 0.22 },
        { upperBoundCents: 191_950_00, rate: 0.24 },
        { upperBoundCents: 243_700_00, rate: 0.32 },
        { upperBoundCents: 609_350_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'qualifying-surviving-spouse': [
        { upperBoundCents: 23_200_00, rate: 0.10 },
        { upperBoundCents: 94_300_00, rate: 0.12 },
        { upperBoundCents: 201_050_00, rate: 0.22 },
        { upperBoundCents: 383_900_00, rate: 0.24 },
        { upperBoundCents: 487_450_00, rate: 0.32 },
        { upperBoundCents: 731_200_00, rate: 0.35 },
        { rate: 0.37 },
      ],
    },
  },
  2025: {
    standardDeductionCents: {
      'single': 15_750_00,
      'married-joint': 31_500_00,
      'married-separate': 15_750_00,
      'head-of-household': 23_625_00,
      'qualifying-surviving-spouse': 31_500_00,
    },
    ordinaryIncomeBrackets: {
      'single': [
        { upperBoundCents: 11_925_00, rate: 0.10 },
        { upperBoundCents: 48_475_00, rate: 0.12 },
        { upperBoundCents: 103_350_00, rate: 0.22 },
        { upperBoundCents: 197_300_00, rate: 0.24 },
        { upperBoundCents: 250_525_00, rate: 0.32 },
        { upperBoundCents: 626_350_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-joint': [
        { upperBoundCents: 23_850_00, rate: 0.10 },
        { upperBoundCents: 96_950_00, rate: 0.12 },
        { upperBoundCents: 206_700_00, rate: 0.22 },
        { upperBoundCents: 394_600_00, rate: 0.24 },
        { upperBoundCents: 501_050_00, rate: 0.32 },
        { upperBoundCents: 751_600_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-separate': [
        { upperBoundCents: 11_925_00, rate: 0.10 },
        { upperBoundCents: 48_475_00, rate: 0.12 },
        { upperBoundCents: 103_350_00, rate: 0.22 },
        { upperBoundCents: 197_300_00, rate: 0.24 },
        { upperBoundCents: 250_525_00, rate: 0.32 },
        { upperBoundCents: 375_800_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'head-of-household': [
        { upperBoundCents: 17_000_00, rate: 0.10 },
        { upperBoundCents: 64_850_00, rate: 0.12 },
        { upperBoundCents: 103_350_00, rate: 0.22 },
        { upperBoundCents: 197_300_00, rate: 0.24 },
        { upperBoundCents: 250_500_00, rate: 0.32 },
        { upperBoundCents: 626_350_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'qualifying-surviving-spouse': [
        { upperBoundCents: 23_850_00, rate: 0.10 },
        { upperBoundCents: 96_950_00, rate: 0.12 },
        { upperBoundCents: 206_700_00, rate: 0.22 },
        { upperBoundCents: 394_600_00, rate: 0.24 },
        { upperBoundCents: 501_050_00, rate: 0.32 },
        { upperBoundCents: 751_600_00, rate: 0.35 },
        { rate: 0.37 },
      ],
    },
  },
  2026: {
    standardDeductionCents: {
      'single': 16_000_00,
      'married-joint': 32_000_00,
      'married-separate': 16_000_00,
      'head-of-household': 24_000_00,
      'qualifying-surviving-spouse': 32_000_00,
    },
    ordinaryIncomeBrackets: {
      'single': [
        { upperBoundCents: 12_000_00, rate: 0.10 },
        { upperBoundCents: 49_000_00, rate: 0.12 },
        { upperBoundCents: 104_100_00, rate: 0.22 },
        { upperBoundCents: 198_950_00, rate: 0.24 },
        { upperBoundCents: 252_650_00, rate: 0.32 },
        { upperBoundCents: 633_950_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-joint': [
        { upperBoundCents: 24_000_00, rate: 0.10 },
        { upperBoundCents: 98_000_00, rate: 0.12 },
        { upperBoundCents: 208_200_00, rate: 0.22 },
        { upperBoundCents: 397_900_00, rate: 0.24 },
        { upperBoundCents: 505_300_00, rate: 0.32 },
        { upperBoundCents: 760_800_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'married-separate': [
        { upperBoundCents: 12_000_00, rate: 0.10 },
        { upperBoundCents: 49_000_00, rate: 0.12 },
        { upperBoundCents: 104_100_00, rate: 0.22 },
        { upperBoundCents: 198_950_00, rate: 0.24 },
        { upperBoundCents: 252_650_00, rate: 0.32 },
        { upperBoundCents: 380_400_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'head-of-household': [
        { upperBoundCents: 17_150_00, rate: 0.10 },
        { upperBoundCents: 65_650_00, rate: 0.12 },
        { upperBoundCents: 104_100_00, rate: 0.22 },
        { upperBoundCents: 198_950_00, rate: 0.24 },
        { upperBoundCents: 252_600_00, rate: 0.32 },
        { upperBoundCents: 633_950_00, rate: 0.35 },
        { rate: 0.37 },
      ],
      'qualifying-surviving-spouse': [
        { upperBoundCents: 24_000_00, rate: 0.10 },
        { upperBoundCents: 98_000_00, rate: 0.12 },
        { upperBoundCents: 208_200_00, rate: 0.22 },
        { upperBoundCents: 397_900_00, rate: 0.24 },
        { upperBoundCents: 505_300_00, rate: 0.32 },
        { upperBoundCents: 760_800_00, rate: 0.35 },
        { rate: 0.37 },
      ],
    },
  },
}

export function resolveFederalTaxYearConfiguration(year: number) {
  const supportedYears = Object.keys(federalTaxConfigurations)
    .map(value => Number.parseInt(value, 10))
    .sort((left, right) => left - right)
  const minimumYear = supportedYears[0] ?? year
  const maximumYear = supportedYears[supportedYears.length - 1] ?? year
  const resolvedYear = year < minimumYear
    ? minimumYear
    : year > maximumYear
      ? maximumYear
      : year

  return {
    configuration: federalTaxConfigurations[resolvedYear] ?? federalTaxConfigurations[minimumYear],
    requestedYear: year,
    resolvedYear,
    usedFallback: resolvedYear !== year,
  }
}

export function calculateFederalOrdinaryIncomeTaxCents({
  filingStatus,
  taxableOrdinaryIncomeCents,
  year,
}: {
  filingStatus: FilingStatus
  taxableOrdinaryIncomeCents: number
  year: number
}) {
  const { configuration } = resolveFederalTaxYearConfiguration(year)
  const brackets = configuration.ordinaryIncomeBrackets[filingStatus]

  let lowerBoundCents = 0
  let taxCents = 0

  for (const bracket of brackets) {
    const upperBoundCents = bracket.upperBoundCents ?? Number.POSITIVE_INFINITY
    const taxableSliceCents = Math.max(
      Math.min(taxableOrdinaryIncomeCents, upperBoundCents) - lowerBoundCents,
      0,
    )

    taxCents += Math.round(taxableSliceCents * bracket.rate)

    if (taxableOrdinaryIncomeCents <= upperBoundCents) {
      return taxCents
    }

    lowerBoundCents = upperBoundCents
  }

  return taxCents
}
