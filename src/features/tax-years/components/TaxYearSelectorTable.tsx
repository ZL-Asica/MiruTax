import type { ColumnDef } from '@tanstack/react-table'
import type { TaxYearRecord } from '../types'

import { Link } from '@tanstack/react-router'
import { ArrowUpRight, FolderOpen, Plus } from 'lucide-react'

import { useMemo } from 'react'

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
import { DataTable, DataTableColumnHeader } from '@/shared/ui/data-table'

interface TaxYearSelectorTableProps {
  taxYears: TaxYearRecord[]
  onCreate: () => void
}

export function TaxYearSelectorTable({
  taxYears,
  onCreate,
}: TaxYearSelectorTableProps) {
  const columns = useMemo<ColumnDef<TaxYearRecord>[]>(() => [
    {
      accessorFn: row => `${row.label ?? `${row.year} Tax Year`} ${row.year}`,
      id: 'workspace',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tax year" />,
      enableHiding: false,
      meta: {
        headerClassName: 'px-4 py-3',
        cellClassName: 'px-4 py-4',
      },
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium text-slate-900">
            {row.original.label ?? `${row.original.year} Tax Year`}
          </p>
          <p className="text-slate-500">{row.original.year}</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3',
        cellClassName: 'px-4 py-4',
      },
      cell: ({ row }) => (
        <Badge className="rounded-full capitalize" variant="outline">
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: 'profileReady',
      accessorFn: row => (row.profileReady ? 'Ready' : 'Needs setup'),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Personal info" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-36 px-4 py-3',
        cellClassName: 'px-4 py-4',
      },
      cell: ({ row }) => (
        <Badge
          className="rounded-full"
          variant={row.original.profileReady ? 'secondary' : 'outline'}
        >
          {row.original.profileReady ? 'Ready' : 'Needs setup'}
        </Badge>
      ),
    },
    {
      id: 'entries',
      accessorFn: row => getTaxYearEntryCount(row),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Entries" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-24 px-4 py-3',
        cellClassName: 'px-4 py-4 text-slate-600',
      },
      cell: ({ row }) => getTaxYearEntryCount(row.original),
    },
    {
      accessorKey: 'updatedAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
      enableHiding: false,
      meta: {
        headerClassName: 'w-32 px-4 py-3',
        cellClassName: 'px-4 py-4 text-slate-600',
      },
      cell: ({ row }) => formatShortDate(row.original.updatedAt),
    },
    {
      id: 'action',
      header: 'Action',
      enableSorting: false,
      enableHiding: false,
      meta: {
        headerClassName: 'w-28 px-4 py-3 text-right',
        cellClassName: 'px-4 py-4 text-right',
      },
      cell: ({ row }) => (
        <Button asChild className="rounded-full" size="sm" variant="outline">
          <Link
            params={{
              taxYearId: row.original.id,
            }}
            to="/tax-years/$taxYearId"
          >
            Open
            <ArrowUpRight />
          </Link>
        </Button>
      ),
    },
  ], [])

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
              <DataTable
                columns={columns}
                contentClassName="rounded-3xl border border-slate-200 bg-white"
                data={taxYears}
                emptyMessage="No tax years yet."
                enablePagination={taxYears.length > 8}
                filterColumnId="workspace"
                filterPlaceholder="Search tax year or label"
                initialPageSize={8}
                tableClassName="min-w-full text-sm"
              />
            )}
      </CardContent>
    </Card>
  )
}
