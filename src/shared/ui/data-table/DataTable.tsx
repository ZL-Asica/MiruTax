import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  Row,
  RowSelectionState,
  SortingState,
  Table as TanStackTable,
  VisibilityState,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import {
  resolveDataTablePageSizeOptions,
  shouldShowDataTableToolbar,
} from './data-table.logic'
import { DataTablePagination } from './DataTablePagination'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData extends unknown, TValue> {
    cellClassName?: string
    headerClassName?: string
  }
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  emptyMessage: string
  contentClassName?: string
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean)
  enablePagination?: boolean
  filterColumnId?: string
  filterPlaceholder?: string
  getRowId?: (originalRow: TData, index: number, parent?: Row<TData>) => string
  initialPageSize?: number
  pageSizeOptions?: number[]
  renderToolbar?: (table: TanStackTable<TData>) => ReactNode
  rowClassName?: (row: Row<TData>) => string
  showSelectionSummary?: boolean
  tableClassName?: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  emptyMessage,
  contentClassName,
  enableRowSelection = false,
  enablePagination = true,
  filterColumnId,
  filterPlaceholder = 'Filter rows...',
  getRowId,
  initialPageSize = 8,
  pageSizeOptions = [8, 12, 20, 40],
  renderToolbar,
  rowClassName,
  showSelectionSummary = false,
  tableClassName,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })
  const resolvedPageSizeOptions = resolveDataTablePageSizeOptions({
    initialPageSize,
    pageSizeOptions,
  })

  const table = useReactTable({
    data,
    columns,
    enableRowSelection,
    getRowId,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(enablePagination
      ? {
          onPaginationChange: setPagination,
          getPaginationRowModel: getPaginationRowModel(),
        }
      : {}),
    autoResetPageIndex: true,
    state: {
      columnFilters,
      columnVisibility,
      rowSelection,
      sorting,
      ...(enablePagination ? { pagination } : {}),
    },
  })

  const showToolbar = shouldShowDataTableToolbar({
    filterColumnId,
    hasCustomToolbar: renderToolbar !== undefined,
  })

  return (
    <div className="flex flex-col">
      {showToolbar
        ? (
            <div className="flex flex-col gap-3 px-4 pb-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
              {filterColumnId === undefined
                ? <div />
                : (
                    <Input
                      value={(table.getColumn(filterColumnId)?.getFilterValue() as string | undefined) ?? ''}
                      onChange={event => table.getColumn(filterColumnId)?.setFilterValue(event.target.value)}
                      placeholder={filterPlaceholder}
                      className="w-full sm:max-w-sm"
                    />
                  )}
              {renderToolbar !== undefined && (
                <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:w-auto sm:justify-end">
                  {renderToolbar(table)}
                </div>
              )}
            </div>
          )
        : null}
      <div className={cn('overflow-hidden border-y', contentClassName)}>
        <Table className={tableClassName}>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHead
                    className={header.column.columnDef.meta?.headerClassName}
                    key={header.id}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0
              ? table.getRowModel().rows.map(row => (
                  <TableRow
                    className={rowClassName?.(row)}
                    key={row.id}
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        className={cell.column.columnDef.meta?.cellClassName}
                        key={cell.id}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 px-4 text-center text-muted-foreground">
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                )}
          </TableBody>
        </Table>
      </div>
      {enablePagination
        ? (
            <DataTablePagination
              pageSizeOptions={resolvedPageSizeOptions}
              showSelectionSummary={showSelectionSummary}
              table={table}
            />
          )
        : null}
    </div>
  )
}
