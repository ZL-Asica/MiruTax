import { describe, expect, it } from 'vitest'

import { optionalStateInputFieldSchema, stateCodeFieldSchema } from './state-input'

describe('state input schemas', () => {
  it('normalizes valid abbreviations and full names', () => {
    expect(stateCodeFieldSchema.parse('il')).toBe('IL')
    expect(optionalStateInputFieldSchema.parse('California')).toBe('CA')
  })

  it('treats blank optional inputs as undefined', () => {
    expect(optionalStateInputFieldSchema.parse('')).toBeUndefined()
    expect(optionalStateInputFieldSchema.parse('   ')).toBeUndefined()
  })

  it('rejects invalid non-empty optional inputs', () => {
    const result = optionalStateInputFieldSchema.safeParse('not-a-state')

    expect(result.success).toBe(false)
  })
})
