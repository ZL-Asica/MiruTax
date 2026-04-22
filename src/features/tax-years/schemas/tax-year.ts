import { z } from 'zod'

export const createTaxYearSchema = z.object({
  year: z.coerce
    .number()
    .int()
    .min(2000)
    .max(new Date().getFullYear() + 1)
    .refine(val => val <= new Date().getFullYear() + 1, {
      message: 'Year cannot be more than next year',
    }),
  label: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
})

export type CreateTaxYearInput = z.infer<typeof createTaxYearSchema>
