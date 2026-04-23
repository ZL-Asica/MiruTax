import { describe, expect, it } from 'vitest'

import {
  resolveDataTablePageSizeOptions,
  shouldShowDataTableToolbar,
} from './data-table.logic'

describe('data table logic', () => {
  it('shows the toolbar only when filtering or custom actions are enabled', () => {
    expect(shouldShowDataTableToolbar({
      filterColumnId: undefined,
      hasCustomToolbar: false,
    })).toBe(false)

    expect(shouldShowDataTableToolbar({
      filterColumnId: 'label',
      hasCustomToolbar: false,
    })).toBe(true)

    expect(shouldShowDataTableToolbar({
      filterColumnId: undefined,
      hasCustomToolbar: true,
    })).toBe(true)
  })

  it('keeps page-size options positive, sorted, unique, and inclusive of the initial size', () => {
    expect(resolveDataTablePageSizeOptions({
      initialPageSize: 8,
      pageSizeOptions: [20, 8, 12, 0, 20, -4],
    })).toEqual([8, 12, 20])
  })
})
