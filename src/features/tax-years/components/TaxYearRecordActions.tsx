import { LoaderCircle, PencilLine, Trash2 } from 'lucide-react'

import { Button } from '@/shared/ui/button'

interface TaxYearRecordActionsProps {
  isDeleting: boolean
  editLabel: string
  deleteLabel: string
  onEdit: () => void
  onDelete: () => void
}

/**
 * Keeps year-owned ledger tables aligned on a single edit/delete action
 * treatment.
 */
export function TaxYearRecordActions({
  isDeleting,
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: TaxYearRecordActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        aria-label={editLabel}
        onClick={onEdit}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <PencilLine />
      </Button>
      <Button
        aria-label={deleteLabel}
        disabled={isDeleting}
        onClick={onDelete}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        {isDeleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
      </Button>
    </div>
  )
}
