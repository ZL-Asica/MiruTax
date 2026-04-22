import { env } from 'cloudflare:workers'

import { TURNSTILE_DEV_BYPASS_TOKEN } from '@/features/auth/lib/turnstile'

interface VerifyTurnstileTokenOptions {
  remoteIp?: string
  token: string
}

interface TurnstileSiteVerifyResponse {
  'error-codes'?: string[]
  'success': boolean
}

const TURNSTILE_VERIFY_URL
  = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

const isDevelopment = import.meta.env.DEV === true

export async function verifyTurnstileToken({
  token,
  remoteIp,
}: VerifyTurnstileTokenOptions) {
  const trimmedToken = token.trim()

  if (
    isDevelopment
    && trimmedToken === TURNSTILE_DEV_BYPASS_TOKEN
  ) {
    return
  }

  if (trimmedToken.length === 0) {
    throw new Error('Complete the Turnstile check to continue.')
  }

  const secretKey = env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim() ?? ''

  if (secretKey.length === 0) {
    throw new Error('Turnstile secret key is not configured.')
  }

  const payload = new URLSearchParams({
    response: trimmedToken,
    secret: secretKey,
  })

  if (typeof remoteIp === 'string' && remoteIp.trim().length > 0) {
    payload.set('remoteip', remoteIp.trim())
  }

  let response: Response

  try {
    response = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: payload.toString(),
    })
  }
  catch {
    throw new Error('Unable to verify the Turnstile challenge right now.')
  }

  if (!response.ok) {
    throw new Error('Unable to verify the Turnstile challenge right now.')
  }

  const result: TurnstileSiteVerifyResponse = await response.json()

  if (result.success) {
    return
  }

  const errorCode = result['error-codes']?.[0]

  switch (errorCode) {
    case undefined:
    case 'timeout-or-duplicate':
      throw new Error('The Turnstile challenge expired. Please try again.')
    case 'missing-input-response':
    case 'invalid-input-response':
      throw new Error('Complete the Turnstile check to continue.')
    default:
      throw new Error('Turnstile could not verify your sign-up attempt.')
  }
}
