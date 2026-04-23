export function shouldShowDataTableToolbar(input: {
  filterColumnId?: string
  hasCustomToolbar: boolean
}) {
  return input.filterColumnId !== undefined || input.hasCustomToolbar
}

export function resolveDataTablePageSizeOptions(input: {
  initialPageSize: number
  pageSizeOptions: number[]
}) {
  const values = [input.initialPageSize, ...input.pageSizeOptions]

  return [...new Set(values)]
    .filter(value => value > 0)
    .sort((left, right) => left - right)
}
