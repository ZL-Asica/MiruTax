import { Link } from '@tanstack/react-router'
import { ArrowRight, Landmark, ReceiptText, ShieldCheck } from 'lucide-react'

import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

const authHighlights = [
  {
    title: 'Residency-aware timelines',
    description:
      'Track nonresident, part-year, and exempt-individual periods on the same ledger as your income events.',
    icon: Landmark,
  },
  {
    title: 'Explainable refund math',
    description:
      'Keep withholding, estimates, and credits attached to real dates so next-year filing stays auditable.',
    icon: ReceiptText,
  },
  {
    title: 'Planning-ready foundation',
    description:
      'Future slices can layer W-4, 1040-ES, retirement, and health account planning on top of this base.',
    icon: ShieldCheck,
  },
]

export function AuthHero() {
  return (
    <section className="flex flex-col gap-6 rounded-[2rem] border border-white/60 bg-white/78 p-8 shadow-2xl shadow-slate-950/5 backdrop-blur motion-safe:animate-[page-enter_500ms_ease-out] lg:p-10">
      <div className="flex flex-wrap items-center gap-3">
        <Badge className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.22em]">
          MiruTax
        </Badge>
        <Badge
          className="rounded-full border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-emerald-700"
          variant="outline"
        >
          D1-backed foundation
        </Badge>
      </div>

      <div className="flex flex-col gap-4">
        <h1 className="max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">
          Understand your taxes before filing season compresses everything into one month.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          Start with a clean yearly workspace, then log income, withholding,
          estimated payments, credits, and residency changes as they happen.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {authHighlights.map(({ description, icon: Icon, title }, index) => (
          <Card
            className="border-white/60 bg-background/75 shadow-sm motion-safe:animate-[page-enter_550ms_ease-out]"
            key={title}
            style={{ animationDelay: `${120 + index * 90}ms` }}
          >
            <CardHeader className="gap-3">
              <Badge className="w-fit rounded-full" variant="secondary">
                <Icon data-icon="inline-start" />
                Foundation
              </Badge>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="border-slate-900/8 bg-slate-950 text-slate-50 shadow-xl">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-300">
              Private beta scope
            </p>
            <p className="text-sm leading-6 text-slate-300">
              Auth, D1 tax-year workspaces, and the first protected dashboard flow are live on this branch.
            </p>
          </div>

          <Button asChild className="rounded-full" variant="secondary">
            <Link preload="intent" to="/">
              Back to overview
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  )
}
