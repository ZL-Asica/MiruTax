import type { TurnstileMode } from '@/features/auth/lib/turnstile'
import { Turnstile } from '@marsidev/react-turnstile'

import { ShieldCheck, TriangleAlert } from 'lucide-react'
import { turnstileSiteKey } from '@/features/auth/lib/turnstile'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'

interface AuthTurnstileProps {
  mode: TurnstileMode
  onTokenChange: (token: string) => void
}

export function AuthTurnstile({
  mode,
  onTokenChange,
}: AuthTurnstileProps) {
  if (mode === 'bypass') {
    return (
      <Alert className="border-emerald-400/25 bg-emerald-500/12 text-emerald-50">
        <ShieldCheck />
        <AlertTitle>Development bypass active</AlertTitle>
        <AlertDescription className="text-emerald-100/90">
          Local and agent-driven UI testing can continue without solving a challenge.
        </AlertDescription>
      </Alert>
    )
  }

  if (mode === 'unavailable') {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertTitle>Turnstile site key missing</AlertTitle>
        <AlertDescription>
          Public sign-up should stay blocked until Cloudflare Turnstile is configured.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <Badge className="w-fit rounded-full" variant="secondary">
        Bot protection
      </Badge>
      <div className="overflow-hidden rounded-[1.25rem] border border-white/12 bg-slate-900/80 p-3">
        <Turnstile
          className="w-full"
          onError={() => onTokenChange('')}
          onExpire={() => onTokenChange('')}
          onSuccess={token => onTokenChange(token)}
          options={{
            action: 'sign-up',
            appearance: 'always',
            size: 'flexible',
            theme: 'dark',
          }}
          siteKey={turnstileSiteKey}
        />
      </div>
    </div>
  )
}
