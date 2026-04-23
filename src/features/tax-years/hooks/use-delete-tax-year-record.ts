import { useCallback, useState } from 'react'

import { confirmDestructiveAction } from '@/shared/lib/confirm'

interface UseDeleteTaxYearRecordOptions<TDeleteData extends Record<string, string>> {
  taxYearId: string
  confirmMessage: string
  errorMessage: string
  onDeleted: (recordId: string) => void
  deleteRecord: (input: { data: TDeleteData }) => Promise<unknown>
  buildDeleteData: (taxYearId: string, recordId: string) => TDeleteData
}

/**
 * Shares the repeated delete-confirmation workflow used by tax-year-owned
 * entry tables.
 */
export function useDeleteTaxYearRecord<TDeleteData extends Record<string, string>>({
  taxYearId,
  confirmMessage,
  errorMessage,
  onDeleted,
  deleteRecord,
  buildDeleteData,
}: UseDeleteTaxYearRecordOptions<TDeleteData>) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletionError, setDeletionError] = useState<string | null>(null)

  const handleDelete = useCallback(async (recordId: string) => {
    if (!confirmDestructiveAction(confirmMessage)) {
      return
    }

    setDeletionError(null)
    setDeletingId(recordId)

    try {
      await deleteRecord({
        data: buildDeleteData(taxYearId, recordId),
      })
      onDeleted(recordId)
    }
    catch (caughtError) {
      setDeletionError(
        caughtError instanceof Error ? caughtError.message : errorMessage,
      )
    }
    finally {
      setDeletingId(null)
    }
  }, [
    buildDeleteData,
    confirmMessage,
    deleteRecord,
    errorMessage,
    onDeleted,
    taxYearId,
  ])

  return {
    deletingId,
    deletionError,
    handleDelete,
  }
}
