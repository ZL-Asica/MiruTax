import type { TaxYearRecord } from '../types'

import { Link } from '@tanstack/react-router'
import { ArrowUpRight, FolderOpen, Plus } from 'lucide-react'

import { getTaxYearEntryCount } from '@/features/tax-years/lib/tax-year-records'
import { formatShortDate } from '@/shared/lib/formatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'

interface TaxYearSelectorTableProps {
  taxYears: TaxYearRecord[]
  onCreate: () => void
}

export function TaxYearSelectorTable({
  taxYears,
  onCreate,
}: TaxYearSelectorTableProps) {
  return (
    <Card className="border-slate-900/10 bg-white/88 shadow-2xl shadow-slate-950/6">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Badge className="w-fit rounded-full" variant="secondary">
              Tax-year workspaces
            </Badge>
            <CardTitle>Choose the year you want to work in</CardTitle>
            <CardDescription>
              The dashboard is now a selector. Open a tax year to edit personal
              info, timelines, ledger events, and projections inside that
              dedicated workspace.
            </CardDescription>
          </div>

          <Button
            className="rounded-full shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            onClick={onCreate}
            type="button"
          >
            <Plus data-icon="inline-start" />
            Create tax year
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {taxYears.length === 0
          ? (
              <Alert className="border-dashed">
                <FolderOpen />
                <AlertTitle>No tax years yet</AlertTitle>
                <AlertDescription>
                  Create your first tax year to start tracking personal info,
                  timelines, income, taxes paid, and credits inside one yearly
                  workspace.
                </AlertDescription>
              </Alert>
            )
          : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Tax year</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Personal info</th>
                      <th className="px-4 py-3 font-medium">Entries</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxYears.map(record => (
                      <tr className="border-t border-slate-200" key={record.id}>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <p className="font-medium text-slate-900">
                              {record.label ?? `${record.year} Tax Year`}
                            </p>
                            <p className="text-slate-500">{record.year}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge className="rounded-full capitalize" variant="outline">
                            {record.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            className="rounded-full"
                            variant={record.profileReady ? 'secondary' : 'outline'}
                          >
                            {record.profileReady ? 'Ready' : 'Needs setup'}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {getTaxYearEntryCount(record)}
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          {formatShortDate(record.updatedAt)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Button asChild className="rounded-full" size="sm" variant="outline">
                            <Link
                              params={{
                                taxYearId: record.id,
                              }}
                              to="/tax-years/$taxYearId"
                            >
                              Open
                              <ArrowUpRight />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </CardContent>
    </Card>
  )
}
