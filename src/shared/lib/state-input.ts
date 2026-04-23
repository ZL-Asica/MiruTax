import { z } from 'zod'

import { normalizeStateInput } from '@/shared/lib/us-state-options'

export const stateCodeFieldSchema = z
  .string()
  .trim()
  .transform(value => normalizeStateInput(value))
  .refine((value): value is string => value !== undefined, {
    message: 'Use a U.S. state or territory abbreviation or full name.',
  })

/**
 * Accepts a blank state input, but rejects any non-empty value that cannot be
 * normalized to a supported U.S. state or territory code.
 */
export const optionalStateInputFieldSchema = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .superRefine((value, ctx) => {
    if (value === undefined) {
      return
    }

    if (normalizeStateInput(value) === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Use a U.S. state or territory abbreviation or full name.',
      })
    }
  })
  .transform(value => (value === undefined ? undefined : normalizeStateInput(value)))
