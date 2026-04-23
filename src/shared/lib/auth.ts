import type { BetterAuthPlugin } from 'better-auth'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { env } from 'cloudflare:workers'

import { verifyTurnstileToken } from '@/features/auth/server/turnstile.server'
import { db } from '@/shared/db'
import * as schema from '@/shared/db/schema'

const isDevelopment = import.meta.env.DEV === true

function getTurnstileToken(body: unknown) {
  if (typeof body !== 'object' || body === null) {
    return ''
  }

  if (!('turnstileToken' in body)) {
    return ''
  }

  return typeof body.turnstileToken === 'string' ? body.turnstileToken : ''
}

function clearTurnstileToken(body: unknown) {
  if (typeof body !== 'object' || body === null) {
    return
  }

  delete (body as Record<string, unknown>).turnstileToken
}

function getTrustedOrigins(baseURL: string | undefined) {
  const origins = new Set<string>()

  if (typeof baseURL === 'string' && baseURL.trim().length > 0) {
    try {
      origins.add(new URL(baseURL).origin)
    }
    catch {
      // Ignore malformed env values and fall back to explicit dev origins below.
    }
  }

  if (isDevelopment) {
    const devPorts = [
      '3000',
      '3001',
      '3002',
      '3003',
      '4173',
      '4174',
      '4175',
    ]

    for (const host of ['localhost', '127.0.0.1']) {
      for (const port of devPorts) {
        origins.add(`http://${host}:${port}`)
      }
    }
  }

  return [...origins]
}

const turnstilePlugin: BetterAuthPlugin = {
  id: 'turnstile-sign-up-protection',
  hooks: {
    before: [
      {
        matcher(context: { path?: string }) {
          return context.path === '/sign-up/email'
        },
        handler: createAuthMiddleware(async (context) => {
          const forwardedFor = context.headers
            ?.get('x-forwarded-for')
            ?.split(',')[0]
            ?.trim()

          try {
            await verifyTurnstileToken({
              token: getTurnstileToken(context.body),
              remoteIp:
                context.headers?.get('cf-connecting-ip')
                ?? forwardedFor
                ?? undefined,
            })
          }
          catch (error) {
            throw APIError.from('BAD_REQUEST', {
              code: 'INVALID_TURNSTILE_TOKEN',
              message:
                error instanceof Error
                  ? error.message
                  : 'Unable to verify the Turnstile challenge.',
            })
          }

          clearTurnstileToken(context.body)
        }),
      },
    ],
  },
}

export const auth = betterAuth({
  appName: 'MiruTax',
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: getTrustedOrigins(env.BETTER_AUTH_URL),
  plugins: [turnstilePlugin, tanstackStartCookies()],
})
