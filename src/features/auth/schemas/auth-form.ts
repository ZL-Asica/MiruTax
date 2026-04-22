import { z } from 'zod'

export const authNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter your name.')
  .max(80, 'Keep your name under 80 characters.')

export const authEmailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .email('Enter a valid email address.')

export const authPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Keep your password under 72 characters.')

export const signInSchema = z.object({
  email: authEmailSchema,
  password: authPasswordSchema,
})

export const signUpSchema = z.object({
  name: authNameSchema,
  email: authEmailSchema,
  password: authPasswordSchema,
  turnstileToken: z.string().optional(),
})

export type SignInValues = z.infer<typeof signInSchema>
export type SignUpValues = z.infer<typeof signUpSchema>
