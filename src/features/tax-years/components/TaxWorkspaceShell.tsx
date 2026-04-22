import type {
  WorkspaceSectionId,
  WorkspaceSidebarSection,
} from '@/features/tax-years/lib/workspace-dashboard'

import { LogOut } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

interface TaxWorkspaceShellProps {
  activeSection: WorkspaceSectionId
  amountValue: string
  sectionTitle: string
  sectionDescription: string
  sections: WorkspaceSidebarSection[]
  summary: {
    amountLabel: string
    amountTone: 'positive' | 'negative' | 'neutral'
    filingStateLabel: string
    identitySummary: string
    progressLabel: string
  }
  onSectionChange: (section: WorkspaceSectionId) => void
  onSignOut: () => void
  isSigningOut: boolean
  taxYearLabel: string
  taxYearSubtitle: string
  children: React.ReactNode
}

const sectionStatusClassNames = {
  'complete': 'bg-emerald-500',
  'in-progress': 'bg-sky-500',
  'needs-attention': 'bg-amber-500',
  'not-started': 'bg-slate-300 dark:bg-slate-600',
  'locked': 'bg-slate-200 dark:bg-slate-700',
} as const

const amountToneClassNames = {
  'positive': 'text-emerald-700 dark:text-emerald-300',
  'negative': 'text-rose-700 dark:text-rose-300',
  'neutral': 'text-slate-950 dark:text-slate-50',
} as const

export function TaxWorkspaceShell({
  activeSection,
  amountValue,
  sectionTitle,
  sectionDescription,
  sections,
  summary,
  onSectionChange,
  onSignOut,
  isSigningOut,
  taxYearLabel,
  taxYearSubtitle,
  children,
}: TaxWorkspaceShellProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="min-w-0 xl:sticky xl:top-4 xl:self-start">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-sm dark:border-slate-800 dark:bg-slate-950/80">
          <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Tax workspace
            </p>
            <h1 className="mt-2 text-lg font-semibold tracking-tight text-slate-950 dark:text-slate-50">
              {taxYearLabel}
            </h1>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {taxYearSubtitle}
            </p>
          </div>

          <nav
            aria-label="Tax workspace sections"
            className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3 xl:flex-col xl:overflow-visible dark:border-slate-800"
          >
            {sections.map(section => {
              const isActive = section.id === activeSection

              return (
                <button
                  aria-controls={`workspace-section-${section.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group flex min-w-[13rem] shrink-0 items-start gap-3 rounded-xl border px-3 py-3 text-left transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 xl:min-w-0',
                    isActive
                      ? 'border-slate-900 bg-slate-950 text-white shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-900',
                  )}
                  id={`workspace-nav-${section.id}`}
                  key={section.id}
                  onClick={() => onSectionChange(section.id)}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1 size-2.5 rounded-full',
                      isActive
                        ? 'bg-current'
                        : sectionStatusClassNames[section.status],
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-5">
                      {section.label}
                    </span>
                    <span
                      className={cn(
                        'mt-1 block text-xs leading-5 break-words',
                        isActive
                          ? 'text-white/80 dark:text-slate-700'
                          : 'text-slate-500 dark:text-slate-400',
                      )}
                    >
                      {section.countLabel}
                    </span>
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="space-y-3 px-4 py-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Filing state
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {summary.filingStateLabel}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {summary.progressLabel}
              </p>
            </div>

            <Button
              className="w-full justify-center"
              disabled={isSigningOut}
              onClick={onSignOut}
              type="button"
              variant="outline"
            >
              <LogOut data-icon="inline-start" />
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-sm dark:border-slate-800 dark:bg-slate-950/80">
          <div className="grid gap-4 border-b border-slate-200 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_18rem] dark:border-slate-800">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                Return summary
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
                  {summary.amountLabel}
                </h2>
                <p className={cn('text-2xl font-semibold tracking-tight', amountToneClassNames[summary.amountTone])}>
                  {amountValue}
                </p>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {summary.identitySummary}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Current section
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-slate-50">
                {sectionTitle}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {sectionDescription}
              </p>
            </div>
          </div>
        </header>

        <section
          aria-labelledby={`workspace-nav-${activeSection}`}
          className="min-w-0"
          id={`workspace-section-${activeSection}`}
        >
          {children}
        </section>
      </div>
    </div>
  )
}
