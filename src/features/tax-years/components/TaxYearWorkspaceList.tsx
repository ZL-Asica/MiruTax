import type { TaxYearRecord } from '../types'

import { FolderOpen } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { TaxYearWorkspaceCard } from './TaxYearWorkspaceCard'

interface TaxYearWorkspaceListProps {
  taxYears: TaxYearRecord[]
}

export function TaxYearWorkspaceList({
  taxYears,
}: TaxYearWorkspaceListProps) {
  return (
    <Card className="border-slate-900/10 bg-slate-950 text-slate-50 shadow-xl motion-safe:animate-[page-enter_620ms_ease-out]">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <Badge className="w-fit rounded-full" variant="secondary">
              Your workspaces
            </Badge>
            <CardTitle>Track one year at a time</CardTitle>
            <CardDescription className="text-slate-200">
              This first protected flow establishes the yearly ledger structure for later refund and tax-paid monitoring.
            </CardDescription>
          </div>

          <Badge
            className="rounded-full border-white/12 bg-white/6 px-4 py-2 text-slate-100"
            variant="outline"
          >
            {taxYears.length}
            {' '}
            years
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {taxYears.length
          ? taxYears.map(record => (
              <TaxYearWorkspaceCard key={record.id} record={record} />
            ))
          : (
              <Alert className="border-dashed border-white/20 bg-white/5 text-slate-50">
                <FolderOpen />
                <AlertTitle>No tax years yet</AlertTitle>
                <AlertDescription className="text-slate-200">
                  Create your first workspace on the left, then the next development slice can attach profile, residency, and income ledger data to it.
                </AlertDescription>
              </Alert>
            )}
      </CardContent>
    </Card>
  )
}
