import { describe, expect, it } from 'vitest'

import {
  matchesOptionComboboxQuery,
  resolveOptionComboboxOpenChange,
  shouldOpenOptionComboboxFromInputClick,
} from '@/shared/ui/option-combobox.logic'

describe('option combobox logic', () => {
  it('matches full labels, abbreviations, and extra search terms', () => {
    const option = {
      label: 'District of Columbia',
      value: 'DC',
      searchTerms: ['washington dc'],
    }

    expect(matchesOptionComboboxQuery(option, '')).toBe(true)
    expect(matchesOptionComboboxQuery(option, 'district')).toBe(true)
    expect(matchesOptionComboboxQuery(option, 'dc')).toBe(true)
    expect(matchesOptionComboboxQuery(option, 'washington')).toBe(true)
    expect(matchesOptionComboboxQuery(option, 'virginia')).toBe(false)
  })

  it('keeps the popup closed when the control is disabled', () => {
    expect(shouldOpenOptionComboboxFromInputClick(false)).toBe(true)
    expect(shouldOpenOptionComboboxFromInputClick(true)).toBe(false)
    expect(resolveOptionComboboxOpenChange(false, true)).toBe(true)
    expect(resolveOptionComboboxOpenChange(false, false)).toBe(false)
    expect(resolveOptionComboboxOpenChange(true, true)).toBe(false)
  })
})
