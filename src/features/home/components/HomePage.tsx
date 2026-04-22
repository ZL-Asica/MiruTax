import { Link } from '@tanstack/react-router'
import { ArrowRight, ChartSpline, Landmark, Sparkles } from 'lucide-react'

import { authClient } from '@/shared/lib/auth-client'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'

const homeHighlights = [
  {
    title: 'Track facts in real time',
    description:
      'Record salary, interest, dividends, gains, withholding, estimates, and credits when they happen.',
    icon: Landmark,
  },
  {
    title: 'Explain projections',
    description:
      'Future refund or balance-due math should trace back to entered events and residency assumptions.',
    icon: ChartSpline,
  },
  {
    title: 'Plan ahead',
    description:
      'Later releases can help with W-4 tuning, 1040-ES, HSA, IRA, and 401(k) decisions.',
    icon: Sparkles,
  },
]

export function HomePage() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#f7f4ee_0%,_#fffdfa_32%,_#eef3fb_100%)] px-4 py-8 text-foreground">
      <div className="mx-auto max-w-6xl">
        <Card className="overflow-hidden border-white/70 bg-white/84 shadow-2xl shadow-slate-950/5 backdrop-blur motion-safe:animate-[page-enter_500ms_ease-out]">
          <CardHeader className="gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.22em]">
                  MiruTax
                </Badge>
                <Badge className="rounded-full px-3 py-1" variant="outline">
                  Private beta
                </Badge>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild className="rounded-full" variant="outline">
                  <Link preload="intent" to={session ? '/dashboard' : '/login'}>
                    {session ? 'Review workspace' : 'Sign in'}
                  </Link>
                </Button>
                <Button asChild className="rounded-full">
                  <Link preload="intent" to={session ? '/dashboard' : '/login'}>
                    {session ? 'Open dashboard' : 'Start tracking'}
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="flex flex-col gap-6">
                <div className="flex flex-wrap gap-3">
                  <Badge className="rounded-full px-4 py-2" variant="secondary">
                    Illinois and Georgia split-year support planned
                  </Badge>
                  <Badge className="rounded-full px-4 py-2" variant="secondary">
                    NRA, RA, F-1, and J-1 support on roadmap
                  </Badge>
                </div>

                <div className="flex flex-col gap-4">
                  <CardTitle className="max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
                    A tax ledger for the year you are living through, not just the return you file later.
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-lg leading-8">
                    Record salary, interest, dividends, capital gains,
                    withholding, estimated payments, and credits as they happen.
                    Keep residency and visa status on a timeline so the refund
                    estimate stays explainable.
                  </CardDescription>
                </div>
              </div>

              <div className="grid gap-4">
                {homeHighlights.map(({ description, icon: Icon, title }, index) => (
                  <Card
                    className="border-white/70 bg-background/80 shadow-sm motion-safe:animate-[page-enter_560ms_ease-out]"
                    key={title}
                    style={{ animationDelay: `${160 + index * 80}ms` }}
                  >
                    <CardHeader className="gap-3">
                      <Badge className="w-fit rounded-full" variant="secondary">
                        <Icon data-icon="inline-start" />
                        Foundation
                      </Badge>
                      <CardTitle className="text-base">{title}</CardTitle>
                      <CardDescription>{description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="pt-6">
            <div className="rounded-[1.75rem] border border-border/70 bg-slate-950 px-6 py-5 text-sm text-slate-200">
              {isPending
                ? (
                    <div className="flex flex-col gap-3">
                      <Skeleton className="h-4 w-40 bg-white/10" />
                      <Skeleton className="h-4 w-full max-w-2xl bg-white/10" />
                    </div>
                  )
                : session
                  ? `Signed in as ${session.user.email}. Your dashboard is ready for the first tax-year workspace.`
                  : 'Current branch includes D1-backed auth, shadcn UI foundations, and the first protected tax-year workspace flow.'}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
