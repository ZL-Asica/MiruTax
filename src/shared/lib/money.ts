export function parseCurrencyInputToCents(value: string) {
  const normalized = value.trim().replace(/[$,\s]/g, '')

  if (normalized.length === 0) {
    return Number.NaN
  }

  const parsed = Number(normalized)

  if (!Number.isFinite(parsed)) {
    return Number.NaN
  }

  return Math.round(parsed * 100)
}
