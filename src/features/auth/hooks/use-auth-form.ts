import type { TurnstileMode } from '../lib/turnstile'
import type { SignInValues, SignUpValues } from '../schemas/auth-form'
import { useForm } from '@tanstack/react-form-start'

import { useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'

import { useState } from 'react'
import { authClient } from '@/shared/lib/auth-client'
import {
  TURNSTILE_DEV_BYPASS_TOKEN,

} from '../lib/turnstile'
import {
  signInSchema,

  signUpSchema,

} from '../schemas/auth-form'
import { signUpFn } from '../server/sign-up.functions'

interface UseAuthFormOptions {
  redirectTo: string
}

type UseSignUpFormOptions = UseAuthFormOptions & {
  turnstileMode: TurnstileMode
}

export function useSignInForm({ redirectTo }: UseAuthFormOptions) {
  const navigate = useNavigate()
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    } satisfies SignInValues,
    onSubmit: async ({ value }) => {
      setSubmissionError(null)

      const parsed = signInSchema.safeParse(value)

      if (!parsed.success) {
        return
      }

      const result = await authClient.signIn.email(parsed.data)

      if (result.error) {
        setSubmissionError(result.error.message ?? 'Unable to sign you in.')
        return
      }

      await navigate({ to: redirectTo })
    },
  })

  return {
    form,
    submissionError,
  }
}

export function useSignUpForm({
  redirectTo,
  turnstileMode,
}: UseSignUpFormOptions) {
  const navigate = useNavigate()
  const signUp = useServerFn(signUpFn)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      turnstileToken:
        turnstileMode === 'bypass' ? TURNSTILE_DEV_BYPASS_TOKEN : '',
    } satisfies SignUpValues,
    onSubmit: async ({ value }) => {
      setSubmissionError(null)

      if (turnstileMode === 'unavailable') {
        setSubmissionError(
          'Sign-up is unavailable until the Turnstile site key is configured.',
        )
        return
      }

      const parsed = signUpSchema.safeParse(value)

      if (!parsed.success) {
        return
      }

      const turnstileToken = parsed.data.turnstileToken ?? ''

      if (turnstileMode === 'enabled' && turnstileToken.length === 0) {
        setSubmissionError('Complete the Turnstile check to continue.')
        return
      }

      try {
        await signUp({
          data: parsed.data,
        })
      }
      catch (caughtError) {
        setSubmissionError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to create your account.',
        )
        return
      }

      await navigate({ to: redirectTo })
    },
  })

  return {
    form,
    submissionError,
  }
}
