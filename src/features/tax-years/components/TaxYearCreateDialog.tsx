import type { TaxYearRecord } from '../types'

import { X } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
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
  if (!isOpen) {
    return null
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-10 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
    >
      <Card
        className="w-full max-w-xl border-white/70 bg-white/96 shadow-2xl shadow-slate-950/15"
        onClick={event => event.stopPropagation()}
      >
        <CardHeader className="gap-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle>Create a tax year</CardTitle>
              <CardDescription>
                Start a dedicated yearly workspace, then open it to add personal
                info, residency, income, payments, and credits.
              </CardDescription>
            </div>

            <Button
              aria-label="Close create tax year dialog"
              onClick={onClose}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <TaxYearCreateForm
            onCreated={(record) => {
              onCreated(record)
              onClose()
            }}
            variant="plain"
          />
        </CardContent>
      </Card>
    </div>
  )
}
