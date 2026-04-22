import { z } from 'zod'

import { normalizeStateInput } from '@/shared/lib/us-state-options'

export const stateCodeFieldSchema = z
  .string()
  .trim()
  .transform(value => normalizeStateInput(value))
  .refine((value): value is string => value !== undefined, {
    message: 'Use a U.S. state or territory abbreviation or full name.',
  })

export const optionalStateInputFieldSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .transform(value => (value === undefined ? undefined : normalizeStateInput(value)))
  .refine(value => value === undefined || typeof value === 'string', {
    message: 'Use a U.S. state or territory abbreviation or full name.',
  })
