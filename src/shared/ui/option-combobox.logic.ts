export interface OptionComboboxOption {
  label: string
  value: string
  searchTerms?: string[]
}

export const optionComboboxEmptyValue = '__OPTION_COMBOBOX_EMPTY__'

export function matchesOptionComboboxQuery(
  option: OptionComboboxOption,
  query: string,
) {
  const normalizedQuery = query.trim().toLowerCase()

  if (normalizedQuery.length === 0) {
    return true
  }

  return [
    option.label,
    option.value,
    ...(option.searchTerms ?? []),
  ].some(term => term.toLowerCase().includes(normalizedQuery))
}

export function resolveOptionComboboxOpenChange(
  disabled: boolean,
  requestedOpen: boolean,
) {
  return disabled ? false : requestedOpen
}

export function shouldOpenOptionComboboxFromInputClick(disabled: boolean) {
  return !disabled
}
