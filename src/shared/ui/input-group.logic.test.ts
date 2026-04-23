import { describe, expect, it, vi } from 'vitest'

import {
  focusInputGroupControl,
  inputGroupControlSelector,
} from './input-group.logic'

describe('focusInputGroupControl', () => {
  it('focuses the registered group control', () => {
    const focus = vi.fn()
    const querySelector = vi.fn().mockReturnValue({ focus })

    const result = focusInputGroupControl({ querySelector })

    expect(querySelector).toHaveBeenCalledWith(inputGroupControlSelector)
    expect(focus).toHaveBeenCalledTimes(1)
    expect(result).toEqual({ focus })
  })

  it('returns null when no control is present', () => {
    const querySelector = vi.fn().mockReturnValue(null)

    expect(focusInputGroupControl({ querySelector })).toBeNull()
  })
})
