import { nanoid } from 'nanoid'
import { Skeleton } from '@/shared/ui/skeleton'

const sidebarItemSkeletonKeys = Array.from({ length: 8 }, () => nanoid())

export function TaxYearWorkspacePageSkeleton() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef4ff_0%,#f8fafc_30%,#f6f3ea_100%)] px-4 py-6 dark:bg-[linear-gradient(180deg,#0f172a_0%,#111827_36%,#0f172a_100%)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <Skeleton className="h-5 w-72 rounded-md" />

        <div className="grid gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-0 dark:border-slate-800 dark:bg-slate-950/80">
            <Skeleton className="h-28 w-full rounded-none" />
            <div className="space-y-3 p-3">
              {sidebarItemSkeletonKeys.map(key => (
                <Skeleton className="h-16 rounded-xl" key={key} />
              ))}
            </div>
            <div className="space-y-3 p-4 pt-0">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-10 rounded-xl" />
            </div>
          </div>

          <div className="space-y-5">
            <Skeleton className="h-36 rounded-2xl" />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_20rem]">
              <Skeleton className="h-104 rounded-2xl" />
              <div className="space-y-5">
                <Skeleton className="h-56 rounded-2xl" />
                <Skeleton className="h-64 rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
