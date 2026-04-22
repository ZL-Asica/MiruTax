import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { auth } from '@/shared/lib/auth'

import { signUpSchema } from '../schemas/auth-form'

export const signUpFn = createServerFn({ method: 'POST' })
  .inputValidator(signUpSchema)
  .handler(async ({ data }) => {
    const request = getRequest()

    return auth.api.signUpEmail({
      body: data,
      headers: request.headers,
    })
  })
