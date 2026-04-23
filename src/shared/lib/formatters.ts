const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const preciseCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export function formatCurrencyFromCents(value: number) {
  const dollars = value / 100

  if (Math.abs(value) % 100 === 0) {
    return currencyFormatter.format(dollars)
  }

  return preciseCurrencyFormatter.format(dollars)
}

export function formatShortDate(value: Date) {
  return dateFormatter.format(value)
}
