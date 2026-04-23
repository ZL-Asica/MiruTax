import type { TaxYearRecord } from '../types'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { TaxYearCreateForm } from './TaxYearCreateForm'

interface TaxYearCreateDialogProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (record: TaxYearRecord) => void
}

export function TaxYearCreateDialog({
  isOpen,
  onClose,
  onCreated,
}: TaxYearCreateDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent
        className="w-full max-w-xl border-white/70 bg-white/96 shadow-2xl shadow-slate-950/15 dark:border-slate-800"
        showCloseButton
      >
        <DialogHeader className="gap-3">
          <DialogTitle>Create a tax year</DialogTitle>
          <DialogDescription>
            Start a dedicated yearly workspace, then open it to add personal
            info, residency, income, payments, and credits.
          </DialogDescription>
        </DialogHeader>

        <div>
          <TaxYearCreateForm
            onCreated={(record) => {
              onCreated(record)
              onClose()
            }}
            variant="plain"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
