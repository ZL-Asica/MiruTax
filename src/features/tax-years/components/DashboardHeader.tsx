import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

interface DashboardHeaderProps {
  isSigningOut: boolean
  onSignOut: () => void
  userEmail: string
  userName: string
}

export function DashboardHeader({
  isSigningOut,
  onSignOut,
  userEmail,
  userName,
}: DashboardHeaderProps) {
  const identity = userName.trim().length > 0 ? userName : userEmail

  return (
    <Card className="border-white/60 bg-white/82 shadow-2xl shadow-slate-950/5 motion-safe:animate-[page-enter_500ms_ease-out]">
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-14 border border-border/70 bg-background">
              <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                {identity.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full px-3 py-1" variant="secondary">
                  Workspace dashboard
                </Badge>
                <Badge className="rounded-full px-3 py-1" variant="outline">
                  Tax-year planning
                </Badge>
              </div>
              <CardTitle className="font-serif text-4xl leading-tight sm:text-5xl">
                {identity}
              </CardTitle>
            </div>
          </div>

          <Button
            className="rounded-full"
            disabled={isSigningOut}
            onClick={onSignOut}
            variant="outline"
          >
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </div>

        <CardDescription className="max-w-2xl text-base leading-7">
          Tax years are the top-level workspace in MiruTax. Build one yearly
          ledger first, then attach income, withholding, estimated payments,
          credits, and residency context to it in later slices.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-wrap gap-3">
        <Badge className="rounded-full px-3 py-1" variant="outline">
          Track paid tax before filing
        </Badge>
        <Badge className="rounded-full px-3 py-1" variant="outline">
          Support split-year state moves
        </Badge>
        <Badge className="rounded-full px-3 py-1" variant="outline">
          Layer future refund projections
        </Badge>
      </CardContent>
    </Card>
  )
}
