import { Skeleton } from '@/shared/ui/skeleton'

export function TaxYearWorkspacePageSkeleton() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#eef4ff_0%,_#f8fafc_28%,_#f5efe5_100%)] px-4 py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Skeleton className="h-80 rounded-[2rem]" />
        <div className="gap-6 xl:grid xl:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-4">
            <Skeleton className="h-[34rem] rounded-[2rem]" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-32 rounded-[2rem]" />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <Skeleton className="h-[34rem] rounded-[2rem]" />
              <div className="space-y-5">
                {Array.from({ length: 2 }).map((_, index) => (
                  <Skeleton className="h-56 rounded-[2rem]" key={index} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-24 rounded-[1.5rem]" key={index} />
          ))}
        </div>
      </div>
    </main>
  )
}
