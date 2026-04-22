import { z } from 'zod'

const currentYear = new Date().getFullYear()

export const createTaxYearSchema = z.object({
  year: z.coerce.number().int().min(2000).max(currentYear + 1),
  label: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform(value => (value === undefined || value === '' ? undefined : value)),
})

export type CreateTaxYearInput = z.infer<typeof createTaxYearSchema>
