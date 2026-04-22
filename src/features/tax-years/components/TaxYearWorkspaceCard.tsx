import type { TaxYearRecord } from '../types'

import { CalendarDays, Flag, Wallet } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

interface TaxYearWorkspaceCardProps {
  record: TaxYearRecord
}

export function TaxYearWorkspaceCard({
  record,
}: TaxYearWorkspaceCardProps) {
  const normalizedLabel = record.label?.trim() ?? ''
  const title = normalizedLabel.length > 0
    ? normalizedLabel
    : `${record.year} Tax Year`

  return (
    <Card className="border-white/12 bg-white/6 text-slate-50 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge className="rounded-full" variant="secondary">
            {record.status}
          </Badge>
          <Badge
            className="rounded-full border-emerald-400/25 bg-emerald-400/12 text-emerald-100"
            variant="outline"
          >
            Ledger next
          </Badge>
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription className="text-slate-300">
          First slice foundation for timeline-driven tax tracking.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-slate-200">
            <CalendarDays />
            <span className="text-sm font-medium">Filing year</span>
          </div>
          <p className="text-lg font-semibold">{record.year}</p>
        </div>

        <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-slate-200">
            <Flag />
            <span className="text-sm font-medium">Residency</span>
          </div>
          <p className="text-sm leading-6 text-slate-300">
            Split-year and nonresident modeling is planned next.
          </p>
        </div>

        <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-slate-200">
            <Wallet />
            <span className="text-sm font-medium">Payments</span>
          </div>
          <p className="text-sm leading-6 text-slate-300">
            Withholding, estimates, and credits will attach here.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
