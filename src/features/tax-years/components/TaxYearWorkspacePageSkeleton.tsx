import { Skeleton } from '@/shared/ui/skeleton'

export function TaxYearWorkspacePageSkeleton() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#f3f6ff_0%,_#f6efe4_40%,_#ffffff_100%)] px-4 py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Skeleton className="h-52 rounded-[2rem]" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-32 rounded-[2rem]" key={index} />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-[42rem] rounded-[2rem]" />
            <Skeleton className="h-[26rem] rounded-[2rem]" />
          </div>
          <div className="flex flex-col gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton className="h-[30rem] rounded-[2rem]" key={index} />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
