import type { TaxYearRecord } from '../types'

import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/shared/lib/utils'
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
  const [isMounted, setIsMounted] = useState(isOpen)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react/set-state-in-effect
      setIsMounted(true)

      const frame = window.requestAnimationFrame(() => {
        setIsVisible(true)
      })

      return () => window.cancelAnimationFrame(frame)
    }

    // eslint-disable-next-line react/set-state-in-effect
    setIsVisible(false)

    const timeout = window.setTimeout(() => {
      setIsMounted(false)
    }, 180)

    return () => window.clearTimeout(timeout)
  }, [isOpen])

  if (!isMounted) {
    return null
  }

  return (
    <div
      aria-modal="true"
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-10 backdrop-blur-sm transition-opacity duration-180 ease-out',
        isVisible ? 'opacity-100' : 'opacity-0',
      )}
      onClick={onClose}
      role="dialog"
    >
      <Card
        className={cn(
          'w-full max-w-xl border-white/70 bg-white/96 shadow-2xl shadow-slate-950/15 transition-[opacity,transform] duration-220 ease-out',
          isVisible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-3 scale-[0.97] opacity-0',
        )}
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
              className="transition-transform duration-200 hover:scale-105 hover:bg-slate-100"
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
