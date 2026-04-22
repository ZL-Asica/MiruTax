export function toDateInputValue(value: Date) {
  return value.toISOString().slice(0, 10)
}

export function parseDateInput(value: string) {
  return new Date(`${value}T12:00:00.000Z`)
}
