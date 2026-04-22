export const TURNSTILE_DEV_BYPASS_TOKEN = 'development-bypass'

export type TurnstileMode = 'enabled' | 'bypass' | 'unavailable'

const rawTurnstileSiteKey: unknown
  = import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY
    ?? import.meta.env.VITE_TURNSTILE_SITE_KEY
const configuredSiteKey
  = typeof rawTurnstileSiteKey === 'string' ? rawTurnstileSiteKey.trim() : ''
const isDevelopment = import.meta.env.DEV === true

export const turnstileSiteKey = configuredSiteKey

export const turnstileMode: TurnstileMode = configuredSiteKey.length > 0
  ? 'enabled'
  : isDevelopment
    ? 'bypass'
    : 'unavailable'

export function getTurnstileMessage(mode: TurnstileMode, hasToken = false) {
  switch (mode) {
    case 'enabled':
      return hasToken
        ? 'Turnstile check complete. You can finish creating your account.'
        : 'Complete the Turnstile check to continue.'
    case 'bypass':
      return 'Development bypass is active so local UI testing can continue without a challenge.'
    case 'unavailable':
      return 'Turnstile is not configured for this environment, so sign-up stays disabled until a site key is added.'
  }
}
